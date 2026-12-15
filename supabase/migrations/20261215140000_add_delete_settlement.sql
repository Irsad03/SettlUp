-- fix-emulator-findings: eine Zahlung auch nach den 5 Sekunden „Undo“ wieder löschen.
-- Erlaubt für Zahler, Empfänger oder wer sie eingetragen hat, solange die Person aktives Mitglied
-- der Gruppe ist. Braucht vorher 20261129130000_add_groups.sql (is_group_member) und
-- 20261209140000_add_settlements.sql (created_by).
-- Einmal im Supabase Dashboard ausführen: SQL Editor → New query → einfügen → Run.
-- Mehrfach ausführen schadet nicht.
-- Spec: openspec/specs/activity/spec.md

create or replace function public.delete_settlement(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
begin
  if me is null then
    raise exception 'Not signed in';
  end if;
  delete from public.settlements s
  where s.id = p_id
    and public.is_group_member(s.group_id)
    and me in (s.from_user, s.to_user, s.created_by);
  if not found then
    raise exception 'This payment can not be deleted';
  end if;
end;
$$;

revoke execute on function public.delete_settlement(uuid) from public, anon;
grant execute on function public.delete_settlement(uuid) to authenticated;
