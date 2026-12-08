-- =============================================================================
-- Pohrana datoteka (Supabase Storage)
--   media   – javni bucket za objavljene slike (vijesti, momčadi, sponzori, galerije)
--   private – privatni bucket: dokumenti o privoli i fotografije koje čekaju odobrenje
-- Fotografija s maloljetnicima ostaje u private bucketu dok privola nije potvrđena.
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media', 'media', true, 10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml']),
  ('private', 'private', false, 20971520,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf'])
on conflict (id) do nothing;

-- Javno preuzimanje iz bucketa media radi preko javnog URL-a (bucket je public),
-- pa javnosti ne treba select pravilo (time se sprječava i popisivanje datoteka).

create policy "osoblje čita media" on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and public.is_staff());
create policy "osoblje učitava media" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and public.is_staff());
create policy "osoblje mijenja media" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and public.is_staff())
  with check (bucket_id = 'media' and public.is_staff());
create policy "osoblje briše media" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and public.is_staff());

-- Privatni bucket: fotografi učitavaju fotografije na čekanju (mapa pending/),
-- a dokumente o privoli vide i uređuju samo urednici i administratori.
create policy "osoblje čita private" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'private'
    and (public.is_editor() or (public.is_staff() and name like 'pending/%'))
  );
create policy "osoblje učitava private" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'private'
    and (public.is_editor() or (public.is_staff() and name like 'pending/%'))
  );
create policy "urednici mijenjaju private" on storage.objects
  for update to authenticated
  using (bucket_id = 'private' and public.is_editor())
  with check (bucket_id = 'private' and public.is_editor());
create policy "osoblje briše private" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'private'
    and (public.is_editor() or (public.is_staff() and name like 'pending/%'))
  );
