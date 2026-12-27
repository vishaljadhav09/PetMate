-- Pet weight/coat and certificate sharing, owner neighborhood and match alert preference.
-- The `resting` and `matched` breeding statuses already exist (0001).

-- ============ pets: weight, coat, certificate sharing ============
alter table public.pets
  add column weight_kg numeric(6,2) check (weight_kg > 0 and weight_kg <= 1200),
  add column coat_color text check (char_length(coat_color) <= 40),
  add column certificate_shared boolean not null default false;   -- owner opt-in

grant insert (weight_kg, coat_color, certificate_shared) on public.pets to authenticated;
grant update (weight_kg, coat_color, certificate_shared) on public.pets to authenticated;

-- ============ profiles: neighborhood (public, like city) ============
-- `bio` already exists and is already writable by its owner.
alter table public.profiles
  add column neighborhood text check (char_length(neighborhood) <= 80);

grant update (neighborhood) on public.profiles to authenticated;

-- ============ profile_private: match request alerts ============
alter table public.profile_private
  add column match_alerts boolean not null default true;

grant update (match_alerts) on public.profile_private to authenticated;

-- ============ certificates ============
-- 1. A file behind a verified pet can't be overwritten or removed. To replace it the app uploads
--    under a new path, which clears `verified` (see pets_before_write) until it is reviewed again.
-- 2. Other signed-in users may read a certificate only while its owner shares it.
drop policy "owner manages own certificates" on storage.objects;

create policy "certificate read own" on storage.objects
  for select to authenticated
  using (bucket_id = 'pet-certificates'
         and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "certificate read shared" on storage.objects
  for select to authenticated
  using (bucket_id = 'pet-certificates' and exists (
    select 1 from public.pets p
     where p.certificate_url = objects.name
       and p.certificate_shared
       and p.status = 'active' and p.approved and not p.hidden
       -- a pet must not be able to share a file from someone else's folder
       and p.owner_id::text = (storage.foldername(objects.name))[1]));

create policy "certificate insert own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'pet-certificates'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and not exists (select 1 from public.pets p
                     where p.certificate_url = objects.name and p.verified));

create policy "certificate update own" on storage.objects
  for update to authenticated
  using (bucket_id = 'pet-certificates'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and not exists (select 1 from public.pets p
                     where p.certificate_url = objects.name and p.verified))
  with check (bucket_id = 'pet-certificates'
    and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "certificate delete own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'pet-certificates'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and not exists (select 1 from public.pets p
                     where p.certificate_url = objects.name and p.verified));
