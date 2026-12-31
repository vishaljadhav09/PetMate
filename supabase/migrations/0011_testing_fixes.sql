-- Fixes found in the testing phase (docs/testing/BUG_LIST.md: BUG-003 and BUG-009).

-- ============ BUG-003: verified owner badge ============
-- The old trigger fired on "update of verified". Postgres only fires that when the statement itself
-- sets the column. When pets_before_write cleared `verified` after a breed or certificate change,
-- or a verified pet was deleted, the owner kept the badge.
create or replace function public.sync_verified_owner()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_owner uuid := case when tg_op = 'DELETE' then old.owner_id else new.owner_id end;
begin
  update public.profiles p
     set verified_owner = s.is_verified
    from (select exists (select 1 from public.pets x
                          where x.owner_id = v_owner and x.verified) as is_verified) s
   where p.id = v_owner
     and p.verified_owner is distinct from s.is_verified;
  return null;   -- ignored for AFTER triggers
end $$;

revoke execute on function public.sync_verified_owner() from public, anon, authenticated;

drop trigger pets_sync_verified_owner on public.pets;
create trigger pets_sync_verified_owner
  after insert or update or delete on public.pets
  for each row execute function public.sync_verified_owner();

-- Correct badges that are already wrong.
update public.profiles p
   set verified_owner = s.is_verified
  from (select o.id, exists (select 1 from public.pets x
                              where x.owner_id = o.id and x.verified) as is_verified
          from public.profiles o) s
 where s.id = p.id
   and p.verified_owner is distinct from s.is_verified;

-- ============ BUG-009: stable paging ============
-- Locations are snapped to a ~500 m grid, so many pets are at exactly the same distance. Without a
-- tie-breaker their order can change between pages, repeating some pets and skipping others.
-- Only the "order by" differs from 0005. The signature is the same, so the grants are kept.
create or replace function public.nearby_pets(
  p_lat double precision,
  p_lng double precision,
  p_radius_m integer default 10000,
  p_my_pet_id uuid default null,          -- if given: same species + opposite gender enforced
  p_species public.species_t default null,
  p_breed text default null,
  p_verified_only boolean default false,
  p_vaccinated_only boolean default false,
  p_limit integer default 30,
  p_offset integer default 0
)
returns table (
  id uuid, owner_id uuid, pet_name text, species public.species_t, breed text,
  gender public.gender_t, age_months integer, photos text[], description text,
  pedigree_certified boolean, vaccination_up_to_date boolean, verified boolean,
  stud_fee_type public.stud_fee_type_t, stud_fee integer, city text,
  lat double precision, lng double precision, distance_m double precision,
  owner_name text, owner_rating numeric, owner_rating_count integer, owner_verified boolean
)
language plpgsql stable security invoker set search_path = public, extensions as $$
declare
  v_origin  geography := st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography;
  v_species public.species_t := p_species;
  v_gender  public.gender_t := null;
  v_my      public.pets;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;

  p_radius_m := least(greatest(p_radius_m, 500), 100000);   -- 0.5 km .. 100 km
  p_limit    := least(greatest(p_limit, 1), 50);
  p_offset   := greatest(p_offset, 0);

  if p_my_pet_id is not null then
    select mp.* into v_my from public.pets mp where mp.id = p_my_pet_id and mp.owner_id = auth.uid();
    if v_my.id is null then raise exception 'Pet not found'; end if;
    v_species := v_my.species;
    v_gender  := case v_my.gender when 'male' then 'female'::public.gender_t
                                  else 'male'::public.gender_t end;
  end if;

  return query
  select p.id, p.owner_id, p.pet_name, p.species, p.breed, p.gender,
         public.pet_age_months(p.date_of_birth), p.photos, p.description,
         p.pedigree_certified, p.vaccination_up_to_date, p.verified,
         p.stud_fee_type, p.stud_fee, p.city, p.lat, p.lng,
         st_distance(p.location, v_origin),
         o.name, o.rating_avg, o.rating_count, o.verified_owner
    from public.pets p
    join public.profiles o on o.id = p.owner_id
   where st_dwithin(p.location, v_origin, p_radius_m)
     and p.status = 'active' and p.approved and not p.hidden
     and p.breeding_status = 'available'
     and p.owner_id <> auth.uid()
     and public.pet_age_months(p.date_of_birth) >= public.min_breeding_age_months(p.species, p.breed)
     and (v_species is null or p.species = v_species)
     and (v_gender  is null or p.gender  = v_gender)
     and (p_breed   is null or p.breed ilike '%' || p_breed || '%')
     and (not p_verified_only   or p.verified)
     and (not p_vaccinated_only or p.vaccination_up_to_date)
   order by st_distance(p.location, v_origin), p.id
   limit p_limit offset p_offset;
end $$;
