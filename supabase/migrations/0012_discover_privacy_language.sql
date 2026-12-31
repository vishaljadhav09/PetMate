-- Fixes for docs/testing/BUG_LIST.md: BUG-052, BUG-055, BUG-056 and BUG-057.
--
-- Install an app build made after this migration: older builds read pets with `select *`, which the
-- column grants below refuse.

-- ============ BUG-052: language of push notifications ============
alter table public.profile_private
  add column language text not null default 'en' check (language in ('en', 'mr', 'ar'));

grant update (language) on public.profile_private to authenticated;

-- ============ BUG-057: certificate path and registration number are private ============
-- Row security can't hide single columns, so signed-in users lose direct read access to these two
-- and get them from pet_documents() instead. A column added to `pets` later needs its own grant.
revoke select on public.pets from authenticated;
grant select (id, owner_id, pet_name, species, breed, gender, date_of_birth, photos, description,
              pedigree_certified, vaccination_up_to_date, last_vet_checkup, hip_score, litter_ref,
              owner_attests_breeding_ready, breeding_status, stud_fee_type, stud_fee, location,
              lat, lng, city, verified, approved, hidden, status, created_at, updated_at,
              weight_kg, coat_color, certificate_shared)
  on public.pets to authenticated;

-- Own pets, admins, and listed pets whose owner shares the document.
create function public.pet_documents(p_pet_ids uuid[])
returns table (pet_id uuid, certificate_url text, registration_number text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.certificate_url, p.registration_number
    from public.pets p
   where p.id = any (p_pet_ids)
     and (p.owner_id = auth.uid()
          or public.is_admin()
          or (auth.uid() is not null
              and p.certificate_shared
              and p.status = 'active' and p.approved and not p.hidden));
$$;

-- Storage policies run as the signed-in user, who can no longer read certificate_url, so the two
-- lookups they need move into functions. The rules themselves are the same as in 0010.
create function public.is_certificate_shared(p_path text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.pets p
     where p.certificate_url = p_path
       and p.certificate_shared
       and p.status = 'active' and p.approved and not p.hidden
       -- a pet must not be able to share a file from someone else's folder
       and p.owner_id::text = split_part(p_path, '/', 1));
$$;

create function public.is_certificate_verified(p_path text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.pets p where p.certificate_url = p_path and p.verified);
$$;

revoke execute on function public.pet_documents(uuid[]), public.is_certificate_shared(text),
  public.is_certificate_verified(text) from public, anon;
grant execute on function public.pet_documents(uuid[]), public.is_certificate_shared(text),
  public.is_certificate_verified(text) to authenticated;

alter policy "certificate read shared" on storage.objects
  using (bucket_id = 'pet-certificates' and public.is_certificate_shared(name));

alter policy "certificate insert own" on storage.objects
  with check (bucket_id = 'pet-certificates'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and not public.is_certificate_verified(name));

alter policy "certificate update own" on storage.objects
  using (bucket_id = 'pet-certificates'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and not public.is_certificate_verified(name));

alter policy "certificate delete own" on storage.objects
  using (bucket_id = 'pet-certificates'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and not public.is_certificate_verified(name));

-- ============ BUG-055 and BUG-056: Discover search ============
-- Every filter and the sort order now run here, before paging, and each row carries the total.
-- The signature changes, so the old function is dropped: two overloads would be ambiguous.
drop function public.nearby_pets(double precision, double precision, integer, uuid,
  public.species_t, text, boolean, boolean, integer, integer);

create function public.nearby_pets(
  p_lat double precision,
  p_lng double precision,
  p_radius_m integer default 10000,
  p_my_pet_id uuid default null,          -- if given: same species + opposite gender enforced
  p_species public.species_t default null,
  p_breed text default null,
  p_verified_only boolean default false,
  p_vaccinated_only boolean default false,
  p_limit integer default 30,
  p_offset integer default 0,
  p_pedigree_only boolean default false,
  p_same_breed_only boolean default false,  -- first word of my pet's breed; needs p_my_pet_id
  p_stud_fee_type public.stud_fee_type_t default null,
  p_saved_only boolean default false,
  p_sort text default 'nearest'             -- 'nearest', 'verified' or 'rating'
)
returns table (
  id uuid, owner_id uuid, pet_name text, species public.species_t, breed text,
  gender public.gender_t, age_months integer, photos text[], description text,
  pedigree_certified boolean, vaccination_up_to_date boolean, verified boolean,
  stud_fee_type public.stud_fee_type_t, stud_fee integer, city text,
  lat double precision, lng double precision, distance_m double precision,
  owner_name text, owner_rating numeric, owner_rating_count integer, owner_verified boolean,
  total_count bigint
)
language plpgsql stable security invoker set search_path = public, extensions as $$
declare
  v_origin     geography := st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography;
  v_species    public.species_t := p_species;
  v_gender     public.gender_t := null;
  v_breed_word text := null;
  v_breed      text := null;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;

  p_radius_m := least(greatest(p_radius_m, 500), 100000);   -- 0.5 km .. 100 km
  p_limit    := least(greatest(p_limit, 1), 50);
  p_offset   := greatest(p_offset, 0);

  if p_my_pet_id is not null then
    select mp.species,
           case mp.gender when 'male' then 'female'::public.gender_t
                          else 'male'::public.gender_t end,
           split_part(lower(trim(mp.breed)), ' ', 1)
      into v_species, v_gender, v_breed_word
      from public.pets mp where mp.id = p_my_pet_id and mp.owner_id = auth.uid();
    if not found then raise exception 'Pet not found'; end if;
  end if;

  -- BUG-055: search for a typed %, _ or \ itself instead of treating it as a wildcard.
  v_breed := '%' || regexp_replace(p_breed, '([\\%_])', '\\\1', 'g') || '%';

  return query
  select p.id, p.owner_id, p.pet_name, p.species, p.breed, p.gender,
         public.pet_age_months(p.date_of_birth), p.photos, p.description,
         p.pedigree_certified, p.vaccination_up_to_date, p.verified,
         p.stud_fee_type, p.stud_fee, p.city, p.lat, p.lng,
         st_distance(p.location, v_origin),
         o.name, o.rating_avg, o.rating_count, o.verified_owner,
         count(*) over ()
    from public.pets p
    join public.profiles o on o.id = p.owner_id
   where st_dwithin(p.location, v_origin, p_radius_m)
     and p.status = 'active' and p.approved and not p.hidden
     and p.breeding_status = 'available'
     and p.owner_id <> auth.uid()
     and public.pet_age_months(p.date_of_birth) >= public.min_breeding_age_months(p.species, p.breed)
     and (v_species is null or p.species = v_species)
     and (v_gender  is null or p.gender  = v_gender)
     and (v_breed   is null or p.breed ilike v_breed)
     and (not p_verified_only   or p.verified)
     and (not p_vaccinated_only or p.vaccination_up_to_date)
     and (not p_pedigree_only   or p.pedigree_certified)
     and (not p_same_breed_only or strpos(lower(p.breed), v_breed_word) > 0)
     and (p_stud_fee_type is null or p.stud_fee_type = p_stud_fee_type)
     and (not p_saved_only or exists (
           select 1 from public.favorites f where f.pet_id = p.id and f.user_id = auth.uid()))
   order by case when p_sort = 'rating' then o.rating_avg end desc nulls last,
            case when p_sort = 'verified' and p.verified then 0 else 1 end,
            st_distance(p.location, v_origin), p.id
   limit p_limit offset p_offset;
end $$;

revoke execute on function public.nearby_pets(double precision, double precision, integer, uuid,
  public.species_t, text, boolean, boolean, integer, integer, boolean, boolean,
  public.stud_fee_type_t, boolean, text) from public, anon;
grant execute on function public.nearby_pets(double precision, double precision, integer, uuid,
  public.species_t, text, boolean, boolean, integer, integer, boolean, boolean,
  public.stud_fee_type_t, boolean, text) to authenticated;
