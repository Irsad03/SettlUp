-- add-balances-screen: Ausgleichszahlungen eintragen („Mark as paid“) und rückgängig machen.
-- Die Tabelle settlements gibt es schon (Team-Schema, nur Lese-Policy „Members read settlements“).
-- Braucht vorher 20261129130000_add_groups.sql (is_group_member).
-- Einmal im Supabase Dashboard ausführen: SQL Editor → New query → einfügen → Run.
-- Mehrfach ausführen schadet nicht.
-- Spec: openspec/changes/add-balances-screen/specs/group-balances/spec.md
-- Design: openspec/changes/add-balances-screen/design.md

-- Wer die Zahlung eingetragen hat (für „Undo“). Alte Zeilen bleiben null.
alter table public.settlements add column if not exists created_by uuid references public.profiles (id);
create index if not exists settlements_group_idx on public.settlements (group_id, created_at);

-- Nur Zahler oder Empfänger, beide aktive Mitglieder, Betrag > 0.
create or replace function public.mark_as_paid(
  p_group_id uuid,
  p_from uuid,
  p_to uuid,
  p_amount_cents integer
)
returns public.settlements
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  v_row public.settlements;
begin
  if me is null then
    raise exception 'Not signed in';
  end if;
  if me <> p_from and me <> p_to then
    raise exception 'Only the payer or the receiver can mark this as paid';
  end if;
  if p_from = p_to then
    raise exception 'Payer and receiver must be different';
  end if;
  if p_amount_cents is null or p_amount_cents <= 0 then
    raise exception 'Amount must be more than zero';
  end if;
  if (select count(*) from public.group_members
      where group_id = p_group_id and user_id in (p_from, p_to) and status = 'active') <> 2 then
    raise exception 'Payer and receiver must be members of the group';
  end if;

  insert into public.settlements (group_id, from_user, to_user, amount_cents, created_by)
  values (p_group_id, p_from, p_to, p_amount_cents, me)
  returning * into v_row;
  return v_row;
end;
$$;

-- „Undo“: nur wer eingetragen hat, nur innerhalb von 5 Minuten.
create or replace function public.undo_settlement(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Not signed in';
  end if;
  delete from public.settlements
  where id = p_id
    and created_by = (select auth.uid())
    and created_at > now() - interval '5 minutes';
  if not found then
    raise exception 'This payment can no longer be undone';
  end if;
end;
$$;

revoke execute on function public.mark_as_paid(uuid, uuid, uuid, integer) from public, anon;
grant execute on function public.mark_as_paid(uuid, uuid, uuid, integer) to authenticated;
revoke execute on function public.undo_settlement(uuid) from public, anon;
grant execute on function public.undo_settlement(uuid) to authenticated;
