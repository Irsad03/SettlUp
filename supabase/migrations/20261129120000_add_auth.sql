-- add-auth: Profile zu den Konten aus Supabase Auth.
-- Einmal im Supabase Dashboard ausführen: SQL Editor → New query → einfügen → Run.
-- Spec: openspec/changes/add-auth/specs/auth/spec.md

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  email text,
  default_currency text not null default 'EUR' check (default_currency ~ '^[A-Z]{3}$'),
  language text not null default 'en',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Read own profile" on public.profiles;
create policy "Read own profile" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists "Update own profile" on public.profiles;
create policy "Update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Legt beim Registrieren automatisch das Profil an. Der Name kommt aus signUp({ options: { data: { name } } }).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1), 'New user'), 40),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- API-Zugriff für angemeldete Nutzer (RLS entscheidet, welche Zeilen).
grant select, update on public.profiles to authenticated;
