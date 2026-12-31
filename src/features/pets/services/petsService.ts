import { supabase } from '@/integrations/supabase';
import type { CreatePetData, Pet, PetAddress, PetFilters, PetOwner, UpdatePetData } from '../types';
import type { DiscoverFilters } from '../utils/discoverFilters';
import { mapPetRow, STUD_TYPE_TO_DB, toPetInsert, toPetUpdate } from '../utils/petMapper';
import type { PetDocuments } from '../utils/petMapper';
import { removeCertificate, removePetPhotos } from './photoService';

/** Not `*`: the database refuses the certificate path and registration number (migration 0012). */
const PET_COLUMNS = `id, owner_id, pet_name, species, breed, gender, date_of_birth, photos,
  description, pedigree_certified, vaccination_up_to_date, last_vet_checkup, hip_score, litter_ref,
  owner_attests_breeding_ready, breeding_status, stud_fee_type, stud_fee, lat, lng, city, verified,
  approved, hidden, created_at, weight_kg, coat_color, certificate_shared` as const;

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add the Supabase env vars to .env.');
  }
  return supabase;
}

/** The private document fields of the pets that let me see them, by pet id. */
async function fetchPetDocuments(petIds: string[]): Promise<Map<string, PetDocuments>> {
  if (petIds.length === 0) return new Map();
  const { data, error } = await requireSupabase().rpc('pet_documents', { p_pet_ids: petIds });
  if (error) throw error;
  return new Map(data.map((row) => [row.pet_id, row]));
}

export async function fetchPets(filters: PetFilters = {}): Promise<Pet[]> {
  const client = requireSupabase();

  let query = client
    .from('pets')
    .select(`${PET_COLUMNS}, owner:profiles!pets_owner_id_fkey!inner(verified_owner)` as const);
  if (filters.ids) query = query.in('id', filters.ids);
  if (filters.ownerId) query = query.eq('owner_id', filters.ownerId);
  if (filters.excludeOwnerId) query = query.neq('owner_id', filters.excludeOwnerId);
  if (filters.species) query = query.eq('species', filters.species);
  if (filters.gender) query = query.eq('gender', filters.gender);
  if (filters.breedQuery?.trim()) query = query.ilike('breed', `%${filters.breedQuery.trim()}%`);
  if (filters.verifiedOnly) query = query.eq('owner.verified_owner', true);

  const { data, error } = await query.order('created_at', { ascending: false });
  if (error) throw error;
  const documents = await fetchPetDocuments(data.map((row) => row.id));
  return data.map((row) => mapPetRow(row, documents.get(row.id)));
}

export async function fetchPetById(id: string): Promise<Pet> {
  const client = requireSupabase();
  const { data, error } = await client.from('pets').select(PET_COLUMNS).eq('id', id).single();
  if (error) throw error;
  const documents = await fetchPetDocuments([id]);
  return mapPetRow(data, documents.get(id));
}

export async function createPet(data: CreatePetData): Promise<Pick<Pet, 'id'>> {
  const client = requireSupabase();
  const { data: row, error } = await client
    .from('pets')
    .insert(toPetInsert(data))
    .select('id')
    .single();
  if (error) throw error;
  return row;
}

/** Removes the listing, its private certificate and its photos. Requests for the pet cascade in the database. */
export async function deletePet(id: string): Promise<void> {
  const client = requireSupabase();
  // The path is private, so ask for it while the pet still exists.
  const certificatePath = (await fetchPetDocuments([id])).get(id)?.certificate_url;
  const { data: row, error } = await client
    .from('pets')
    .delete()
    .eq('id', id)
    .select('photos')
    .single();
  if (error) throw error;
  // Best effort: the pet is already gone, so a leftover file must not fail the delete.
  await Promise.allSettled([
    certificatePath ? removeCertificate(certificatePath) : undefined,
    removePetPhotos(row.photos),
  ]);
}

/** Returns the stored status too: the database keeps a pet unavailable below breeding age. */
export async function updatePet(
  id: string,
  data: UpdatePetData
): Promise<Pick<Pet, 'id' | 'breedingStatus'>> {
  const client = requireSupabase();
  const { data: row, error } = await client
    .from('pets')
    .update(toPetUpdate(data))
    .eq('id', id)
    .select('id, breeding_status')
    .single();
  if (error) throw error;
  return { id: row.id, breedingStatus: row.breeding_status };
}

/** The private address of one of my pets. `null` for pets listed before addresses existed. */
export async function fetchPetAddress(petId: string): Promise<PetAddress | null> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('pet_addresses')
    .select('address_line, state, pincode')
    .eq('pet_id', petId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return { addressLine: data.address_line, state: data.state, pincode: data.pincode };
}

export async function savePetAddress(petId: string, address: PetAddress): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('pet_addresses').upsert({
    pet_id: petId,
    address_line: address.addressLine.trim(),
    state: address.state.trim(),
    pincode: address.pincode.trim(),
  });
  if (error) throw error;
}

/** Public owner info. The phone stays empty: it is only revealed after a request is accepted. */
export async function fetchPetOwner(ownerId: string): Promise<PetOwner> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('profiles')
    .select('id, name, city, neighborhood, verified_owner, rating_avg, rating_count')
    .eq('id', ownerId)
    .single();
  if (error) throw error;
  return {
    id: data.id,
    name: data.name,
    phone: '',
    city: data.city ?? '',
    neighborhood: data.neighborhood ?? '',
    verifiedOwner: data.verified_owner,
    ratingAverage: data.rating_avg,
    ratingCount: data.rating_count,
  };
}

export const NEARBY_PAGE_SIZE = 30;

export interface NearbyArgs {
  lat: number;
  lng: number;
  /** All of these run on the server, so they cover every page. */
  filters: DiscoverFilters;
  /** The pet you are matching for. The server then enforces same species + opposite gender. */
  myPetId?: string;
  breed?: string;
  /** Only my favorites. */
  savedOnly?: boolean;
  page?: number;
}

export interface NearbyPage {
  pets: Pet[];
  /** How many pets match on all pages together. */
  total: number;
}

/**
 * One page of nearby compatible pets. The `nearby_pets` function does the filtering,
 * sorting and counting on the server; a second query fetches the full pet rows for the result ids.
 */
export async function fetchNearbyPets(args: NearbyArgs): Promise<NearbyPage> {
  const client = requireSupabase();
  const { filters } = args;
  const page = args.page ?? 0;

  const { data: nearby, error } = await client.rpc('nearby_pets', {
    p_lat: args.lat,
    p_lng: args.lng,
    p_radius_m: Math.round(filters.radiusKm * 1000),
    p_my_pet_id: args.myPetId,
    p_breed: args.breed?.trim() || undefined,
    p_verified_only: filters.verifiedOnly,
    p_vaccinated_only: filters.vaccinatedOnly,
    p_pedigree_only: filters.pedigreeOnly,
    p_same_breed_only: filters.sameBreedOnly,
    p_stud_fee_type: filters.studTerms === 'all' ? undefined : STUD_TYPE_TO_DB[filters.studTerms],
    p_saved_only: args.savedOnly ?? false,
    p_sort: filters.sortBy,
    p_limit: NEARBY_PAGE_SIZE,
    p_offset: page * NEARBY_PAGE_SIZE,
  });
  if (error) throw error;
  if (nearby.length === 0) return { pets: [], total: 0 };

  const ids = nearby.map((row) => row.id);
  const [{ data: rows, error: petsError }, documents] = await Promise.all([
    client.from('pets').select(PET_COLUMNS).in('id', ids),
    fetchPetDocuments(ids),
  ]);
  if (petsError) throw petsError;

  const byId = new Map(rows.map((row) => [row.id, mapPetRow(row, documents.get(row.id))]));
  const pets = nearby.flatMap((row) => {
    const pet = byId.get(row.id);
    if (!pet) return [];
    return [{ ...pet, distanceKm: Number((row.distance_m / 1000).toFixed(1)) }];
  });
  return { pets, total: nearby[0].total_count };
}
