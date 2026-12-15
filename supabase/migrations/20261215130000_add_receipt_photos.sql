-- add-receipt-photos: ein Belegfoto pro Ausgabe in Supabase Storage. Der Inhalt wird nicht gelesen.
-- Braucht vorher 20261209120000_add_expenses.sql (Tabelle expenses, Funktion is_group_member).
-- Einmal im Supabase Dashboard ausführen: SQL Editor → New query → einfügen → Run.
-- Mehrfach ausführen schadet nicht.
-- Spec: openspec/specs/receipt-photos/spec.md

-- Pfad im Bucket, z. B. '<group_id>/<expense_id>.jpg'; null = kein Foto.
alter table public.expenses add column if not exists receipt_path text;

-- Privater Bucket: Fotos nur über signierte Links, höchstens 5 MB, nur Bilder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Der erste Ordner des Pfads ist die Gruppe. Nur aktive Mitglieder dieser Gruppe dürfen
-- Fotos sehen, hochladen, ersetzen und löschen.
drop policy if exists "Members read receipts" on storage.objects;
create policy "Members read receipts" on storage.objects
  for select to authenticated
  using (bucket_id = 'receipts' and public.is_group_member(((storage.foldername(name))[1])::uuid));

drop policy if exists "Members upload receipts" on storage.objects;
create policy "Members upload receipts" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'receipts' and public.is_group_member(((storage.foldername(name))[1])::uuid));

drop policy if exists "Members replace receipts" on storage.objects;
create policy "Members replace receipts" on storage.objects
  for update to authenticated
  using (bucket_id = 'receipts' and public.is_group_member(((storage.foldername(name))[1])::uuid))
  with check (bucket_id = 'receipts' and public.is_group_member(((storage.foldername(name))[1])::uuid));

drop policy if exists "Members delete receipts" on storage.objects;
create policy "Members delete receipts" on storage.objects
  for delete to authenticated
  using (bucket_id = 'receipts' and public.is_group_member(((storage.foldername(name))[1])::uuid));
