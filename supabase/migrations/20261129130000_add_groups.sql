-- add-groups: Gruppen und Mitglieder. Braucht vorher 20261129120000_add_auth.sql.
-- Einmal im Supabase Dashboard ausführen: SQL Editor → New query → einfügen → Run.
-- Spec: openspec/changes/add-groups/specs/groups/spec.md

create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  icon text not null default 'sun' check (icon in ('sun', 'home', 'mountain', 'people', 'ticket', 'car')),
  currency text not null default 'EUR' check (currency in ('EUR', 'CHF', 'USD', 'GBP')),
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now()
);

create table if not exists public.group_members (
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member' check (role in ('admin', 'member')),
  status text not null default 'active' check (status in ('pending', 'active')),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create index if not exists group_members_user_idx on public.group_members (user_id);

alter table public.groups enable row level security;
alter table public.group_members enable row level security;

-- security definer: liest group_members ohne RLS, sonst würde die Policy auf group_members sich selbst abfragen.
create or replace function public.is_group_member(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.group_members
    where group_id = p_group_id and user_id = (select auth.uid()) and status = 'active'
  );
$$;

create or replace function public.shares_group_with(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.group_members me
    join public.group_members other on other.group_id = me.group_id
    where me.user_id = (select auth.uid()) and me.status = 'active' and other.user_id = p_user_id
  );
$$;

drop policy if exists "Members read their groups" on public.groups;
create policy "Members read their groups" on public.groups
  for select to authenticated
  using (public.is_group_member(id));

drop policy if exists "Members read members" on public.group_members;
create policy "Members read members" on public.group_members
  for select to authenticated
  using (public.is_group_member(group_id));

drop policy if exists "Read profiles of group mates" on public.profiles;
create policy "Read profiles of group mates" on public.profiles
  for select to authenticated
  using (public.shares_group_with(id));

-- Neue Gruppe mit der angemeldeten Person als Admin, in einem Schritt.
create or replace function public.create_group(p_name text, p_icon text, p_currency text)
returns public.groups
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_group public.groups;
begin
  if (select auth.uid()) is null then
    raise exception 'Not signed in';
  end if;

  insert into public.groups (name, icon, currency, created_by)
  values (trim(p_name), p_icon, p_currency, (select auth.uid()))
  returning * into new_group;

  insert into public.group_members (group_id, user_id, role, status)
  values (new_group.id, (select auth.uid()), 'admin', 'active');

  return new_group;
end;
$$;

revoke execute on function public.create_group(text, text, text) from public, anon;
grant execute on function public.create_group(text, text, text) to authenticated;
revoke execute on function public.is_group_member(uuid) from public, anon;
grant execute on function public.is_group_member(uuid) to authenticated;
revoke execute on function public.shares_group_with(uuid) from public, anon;
grant execute on function public.shares_group_with(uuid) to authenticated;

-- API-Zugriff für angemeldete Nutzer (RLS entscheidet, welche Zeilen; Schreiben nur über create_group).
grant select on public.groups, public.group_members to authenticated;
