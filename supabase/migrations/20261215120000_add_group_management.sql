-- add-group-management: Gruppe bearbeiten, Mitglieder entfernen, Gruppe verlassen und löschen.
-- Braucht vorher die Migrationen add_groups, add_expenses, add_group_invites und add_settlements.
-- Einmal im Supabase Dashboard ausführen: SQL Editor → New query → einfügen → Run.
-- Mehrfach ausführen schadet nicht.
-- Spec: openspec/specs/group-management/spec.md

-- Wer austritt oder entfernt wird, bekommt den Status 'left'. Die Zeile bleibt, damit der Name
-- in alten Ausgaben sichtbar bleibt. is_group_member verlangt weiterhin 'active'.
alter table public.group_members drop constraint if exists group_members_status_check;
alter table public.group_members
  add constraint group_members_status_check check (status in ('pending', 'active', 'left'));

-- Saldo einer Person in einer Gruppe in Cent (wie logic/computeBalances.js):
-- bezahlt − eigene Anteile + geleistete Zahlungen − erhaltene Zahlungen.
create or replace function public.member_balance(p_group_id uuid, p_user_id uuid)
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select
    coalesce((select sum(amount_cents) from public.expenses
              where group_id = p_group_id and paid_by = p_user_id), 0)
    - coalesce((select sum((shares ->> p_user_id::text)::bigint) from public.expenses
                where group_id = p_group_id and shares ? p_user_id::text), 0)
    + coalesce((select sum(amount_cents) from public.settlements
                where group_id = p_group_id and from_user = p_user_id), 0)
    - coalesce((select sum(amount_cents) from public.settlements
                where group_id = p_group_id and to_user = p_user_id), 0);
$$;

create or replace function public.is_group_admin(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.group_members
    where group_id = p_group_id and user_id = (select auth.uid())
      and role = 'admin' and status = 'active'
  );
$$;

-- Name, Icon und Währung ändern (nur Admin; Währung nur ohne Ausgaben).
create or replace function public.update_group(p_group_id uuid, p_name text, p_icon text, p_currency text)
returns public.groups
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_group public.groups;
  result public.groups;
begin
  if not public.is_group_admin(p_group_id) then
    raise exception 'Only admins can change the group';
  end if;

  select * into current_group from public.groups where id = p_group_id;
  if p_currency <> current_group.currency
     and exists (select 1 from public.expenses where group_id = p_group_id) then
    raise exception 'Currency can''t change once expenses exist';
  end if;

  update public.groups
  set name = trim(p_name), icon = p_icon, currency = p_currency
  where id = p_group_id
  returning * into result;
  return result;
end;
$$;

-- Ein anderes Mitglied entfernen (nur Admin, Saldo 0).
create or replace function public.remove_member(p_group_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_group_admin(p_group_id) then
    raise exception 'Only admins can remove members';
  end if;
  if p_user_id = (select auth.uid()) then
    raise exception 'Use leave group to remove yourself';
  end if;
  if public.member_balance(p_group_id, p_user_id) <> 0 then
    raise exception 'Settle up first';
  end if;

  update public.group_members
  set status = 'left', role = 'member'
  where group_id = p_group_id and user_id = p_user_id and status = 'active';
end;
$$;

-- Gruppe verlassen (Saldo 0). Letzter Admin → ältestes Mitglied wird Admin.
-- Letzte Person → Gruppe wird gelöscht.
create or replace function public.leave_group(p_group_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  next_admin uuid;
begin
  if not public.is_group_member(p_group_id) then
    raise exception 'You are not a member of this group';
  end if;
  if public.member_balance(p_group_id, me) <> 0 then
    raise exception 'Settle up first';
  end if;

  update public.group_members
  set status = 'left', role = 'member'
  where group_id = p_group_id and user_id = me;

  if not exists (select 1 from public.group_members
                 where group_id = p_group_id and status = 'active') then
    delete from public.groups where id = p_group_id;
    return;
  end if;

  if not exists (select 1 from public.group_members
                 where group_id = p_group_id and status = 'active' and role = 'admin') then
    select user_id into next_admin from public.group_members
    where group_id = p_group_id and status = 'active'
    order by joined_at asc
    limit 1;
    update public.group_members set role = 'admin'
    where group_id = p_group_id and user_id = next_admin;
  end if;
end;
$$;

-- Gruppe für alle löschen (nur Admin). Cascade löscht Mitglieder, Ausgaben und Zahlungen.
create or replace function public.delete_group(p_group_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_group_admin(p_group_id) then
    raise exception 'Only admins can delete the group';
  end if;
  delete from public.groups where id = p_group_id;
end;
$$;

-- Wiedereintritt nach 'left': als normales Mitglied mit neuem Beitrittsdatum.
create or replace function public.join_group_with_code(p_code text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  target uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'Not signed in';
  end if;

  select id into target from public.groups
  where invite_code = public.normalize_invite_code(p_code) and invite_expires_at > now();
  if target is null then
    raise exception 'Invalid or expired code';
  end if;

  insert into public.group_members (group_id, user_id, role, status)
  values (target, (select auth.uid()), 'member', 'active')
  on conflict (group_id, user_id) do update
    set status = 'active',
        joined_at = case when public.group_members.status = 'left' then now()
                         else public.group_members.joined_at end;

  return target;
end;
$$;

revoke execute on function public.member_balance(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.is_group_admin(uuid) from public, anon;
grant execute on function public.is_group_admin(uuid) to authenticated;
revoke execute on function public.update_group(uuid, text, text, text) from public, anon;
grant execute on function public.update_group(uuid, text, text, text) to authenticated;
revoke execute on function public.remove_member(uuid, uuid) from public, anon;
grant execute on function public.remove_member(uuid, uuid) to authenticated;
revoke execute on function public.leave_group(uuid) from public, anon;
grant execute on function public.leave_group(uuid) to authenticated;
revoke execute on function public.delete_group(uuid) from public, anon;
grant execute on function public.delete_group(uuid) to authenticated;
