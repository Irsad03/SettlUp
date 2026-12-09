-- add-group-invites: Join-Code pro Gruppe, Beitreten mit Code. Braucht vorher
-- 20261129120000_add_auth.sql und 20261129130000_add_groups.sql.
-- Einmal im Supabase Dashboard ausführen: SQL Editor → New query → einfügen → Run.
-- Mehrfach ausführen schadet nicht.
-- Spec: openspec/changes/add-group-invites/specs/group-invites/spec.md
-- Design: openspec/changes/add-group-invites/design.md

-- Code ohne Bindestrich, 8 Zeichen; lesbar nur für Mitglieder (RLS auf groups aus add-groups).
alter table public.groups add column if not exists invite_code text;
alter table public.groups add column if not exists invite_expires_at timestamptz;
create unique index if not exists groups_invite_code_key on public.groups (invite_code);

-- Neuer, noch nicht vergebener Code. 32 Zeichen ohne 0, O, 1, I; Zufall aus pgcrypto.
create or replace function public.new_invite_code()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  bytes bytea;
  code text;
begin
  loop
    bytes := extensions.gen_random_bytes(8);
    code := '';
    for i in 0..7 loop
      code := code || substr(alphabet, (get_byte(bytes, i) % 32) + 1, 1);
    end loop;
    exit when not exists (select 1 from public.groups where invite_code = code);
  end loop;
  return code;
end;
$$;

-- Großbuchstaben, ohne Leerzeichen und Bindestriche: '7k4p-2mxq' → '7K4P2MXQ'.
create or replace function public.normalize_invite_code(p_code text)
returns text
language sql
immutable
set search_path = ''
as $$
  select upper(regexp_replace(coalesce(p_code, ''), '[\s\-–]', '', 'g'));
$$;

-- Code für Mitglieder; fehlt er oder ist er abgelaufen, gibt es einen neuen (7 Tage).
create or replace function public.get_invite_code(p_group_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  g public.groups;
  admin boolean;
begin
  if (select auth.uid()) is null then
    raise exception 'Not signed in';
  end if;
  if not public.is_group_member(p_group_id) then
    raise exception 'Not a member of this group';
  end if;

  select * into g from public.groups where id = p_group_id for update;
  if g.invite_code is null or g.invite_expires_at is null or g.invite_expires_at <= now() then
    update public.groups
    set invite_code = public.new_invite_code(), invite_expires_at = now() + interval '7 days'
    where id = p_group_id
    returning * into g;
  end if;

  select exists (
    select 1 from public.group_members
    where group_id = p_group_id and user_id = (select auth.uid()) and role = 'admin' and status = 'active'
  ) into admin;

  return jsonb_build_object('code', g.invite_code, 'expires_at', g.invite_expires_at, 'is_admin', admin);
end;
$$;

-- Neuer Code sofort, nur für den Admin. Der alte gilt danach nicht mehr.
create or replace function public.reset_invite_code(p_group_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  g public.groups;
begin
  if (select auth.uid()) is null then
    raise exception 'Not signed in';
  end if;
  if not exists (
    select 1 from public.group_members
    where group_id = p_group_id and user_id = (select auth.uid()) and role = 'admin' and status = 'active'
  ) then
    raise exception 'Only the admin can reset the code';
  end if;

  update public.groups
  set invite_code = public.new_invite_code(), invite_expires_at = now() + interval '7 days'
  where id = p_group_id
  returning * into g;

  return jsonb_build_object('code', g.invite_code, 'expires_at', g.invite_expires_at, 'is_admin', true);
end;
$$;

-- Vorschau „You are joining“: nur mit gültigem Code, nur Name, Icon, Mitglieder, Einladende.
-- Ungültig oder abgelaufen → null.
create or replace function public.preview_group_by_code(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  g public.groups;
begin
  if (select auth.uid()) is null then
    raise exception 'Not signed in';
  end if;

  select * into g from public.groups
  where invite_code = public.normalize_invite_code(p_code) and invite_expires_at > now();
  if not found then
    return null;
  end if;

  return jsonb_build_object(
    'group_id', g.id,
    'name', g.name,
    'icon', g.icon,
    'invited_by', (select name from public.profiles where id = g.created_by),
    'member_count', (select count(*) from public.group_members where group_id = g.id and status = 'active'),
    'member_names', coalesce((
      select jsonb_agg(p.name order by m.joined_at)
      from public.group_members m join public.profiles p on p.id = m.user_id
      where m.group_id = g.id and m.status = 'active'
    ), '[]'::jsonb),
    'already_member', public.is_group_member(g.id)
  );
end;
$$;

-- Beitreten: sofort aktives Mitglied. Wer schon drin ist, bleibt es (kein zweiter Eintrag).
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
  on conflict (group_id, user_id) do update set status = 'active';

  return target;
end;
$$;

revoke execute on function public.new_invite_code() from public, anon, authenticated;
revoke execute on function public.normalize_invite_code(text) from public, anon;
grant execute on function public.normalize_invite_code(text) to authenticated;
revoke execute on function public.get_invite_code(uuid) from public, anon;
grant execute on function public.get_invite_code(uuid) to authenticated;
revoke execute on function public.reset_invite_code(uuid) from public, anon;
grant execute on function public.reset_invite_code(uuid) to authenticated;
revoke execute on function public.preview_group_by_code(text) from public, anon;
grant execute on function public.preview_group_by_code(text) to authenticated;
revoke execute on function public.join_group_with_code(text) from public, anon;
grant execute on function public.join_group_with_code(text) to authenticated;
