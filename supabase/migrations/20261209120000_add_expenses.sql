-- add-expense-storage: Ausgaben in Supabase. Braucht vorher 20261129120000_add_auth.sql
-- und 20261129130000_add_groups.sql.
-- Einmal im Supabase Dashboard ausführen: SQL Editor → New query → einfügen → Run.
-- Mehrfach ausführen schadet nicht. Bestehende Zeilen in `expenses` werden nicht verändert.
-- Spec: openspec/changes/add-expense-storage/specs/expenses/spec.md
-- Design: openspec/changes/add-expense-storage/design.md

-- Tabelle wie im Team-Projekt angelegt: eine Zeile pro Ausgabe, Anteile als JSON
-- (shares: { userId: Cent }, bei Pie zusätzlich percents, bei Items items).
-- Gibt es die Tabelle schon, bleibt sie unverändert.
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  title text not null,
  paid_by uuid not null references public.profiles (id),
  amount_cents integer not null,
  spent_at date not null default current_date,
  category text,
  split_mode text not null default 'equal',
  shares jsonb not null,
  percents jsonb,
  items jsonb,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);

create index if not exists expenses_group_idx on public.expenses (group_id, spent_at desc);

-- Prüfung bei jedem Anlegen und Ändern (Spec „Only members can access expenses“):
-- Betrag > 0, Anteile ergeben genau den Betrag, Zahler und alle Personen mit Anteil sind aktive
-- Mitglieder der Gruppe. security definer, damit group_members ohne RLS gelesen werden kann.
create or replace function public.check_expense()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  share_sum bigint;
begin
  if new.amount_cents is null or new.amount_cents <= 0 then
    raise exception 'The amount must be above zero';
  end if;

  if char_length(trim(coalesce(new.title, ''))) = 0 then
    raise exception 'The title must not be empty';
  end if;

  if new.split_mode not in ('equal', 'pie', 'items') then
    raise exception 'Unknown split mode %', new.split_mode;
  end if;

  if new.shares is null or jsonb_typeof(new.shares) <> 'object' or new.shares = '{}'::jsonb then
    raise exception 'An expense needs at least one share';
  end if;

  if exists (
    select 1 from jsonb_each(new.shares)
    where jsonb_typeof(value) <> 'number' or (value)::text::numeric < 0
      or (value)::text::numeric <> trunc((value)::text::numeric)
  ) then
    raise exception 'Shares must be whole cents and not negative';
  end if;

  select coalesce(sum((value)::text::bigint), 0) into share_sum from jsonb_each(new.shares);
  if share_sum <> new.amount_cents then
    raise exception 'Shares (%) do not add up to the amount (%)', share_sum, new.amount_cents;
  end if;

  if not exists (
    select 1 from public.group_members
    where group_id = new.group_id and user_id = new.paid_by and status = 'active'
  ) then
    raise exception 'The payer is not a member of this group';
  end if;

  if exists (
    select 1 from jsonb_object_keys(new.shares) as k(user_id)
    where not exists (
      select 1 from public.group_members m
      where m.group_id = new.group_id and m.user_id::text = k.user_id and m.status = 'active'
    )
  ) then
    raise exception 'Everyone with a share must be a member of this group';
  end if;

  return new;
end;
$$;

drop trigger if exists check_expense on public.expenses;
create trigger check_expense
  before insert or update on public.expenses
  for each row execute function public.check_expense();

-- Zugriff nur für aktive Mitglieder der Gruppe (is_group_member kommt aus add-groups).
-- Policies ersetzen nichts: Hat das Team schon eigene Policies, kommen diese nur dazu.
alter table public.expenses enable row level security;

drop policy if exists "Members read expenses" on public.expenses;
create policy "Members read expenses" on public.expenses
  for select to authenticated
  using (public.is_group_member(group_id));

drop policy if exists "Members add expenses" on public.expenses;
create policy "Members add expenses" on public.expenses
  for insert to authenticated
  with check (public.is_group_member(group_id));

drop policy if exists "Members change expenses" on public.expenses;
create policy "Members change expenses" on public.expenses
  for update to authenticated
  using (public.is_group_member(group_id))
  with check (public.is_group_member(group_id));

drop policy if exists "Members delete expenses" on public.expenses;
create policy "Members delete expenses" on public.expenses
  for delete to authenticated
  using (public.is_group_member(group_id));

grant select, insert, update, delete on public.expenses to authenticated;

-- Zum Kontrollieren: alle Policies auf expenses. Steht hier eine Policy mit "true" oder für
-- "public"/"anon", kann jeder alle Ausgaben sehen – dann bitte im Team klären.
select policyname, cmd, roles, qual from pg_policies
where schemaname = 'public' and tablename = 'expenses'
order by policyname;
