import type { MatchRequest, Pet, PetOwner } from '@/features/pets/types';
import type { MyProfile } from '@/features/profile/types';
import type { Tables } from '@/types/database';

export const ME = 'user-me';
export const OTHER = 'user-other';

export function makePet(overrides: Partial<Pet> = {}): Pet {
  return {
    id: 'pet-1',
    ownerId: OTHER,
    name: 'Simba',
    species: 'dog',
    breed: 'Beagle',
    gender: 'male',
    dateOfBirth: '2020-01-01',
    vaccinationUpToDate: true,
    pedigreeCertified: false,
    description: 'Calm',
    studTerms: { type: 'negotiable' },
    city: 'Pune',
    photos: [],
    certificateShared: false,
    ownerAttestsBreedingReady: true,
    lat: 18.52,
    lng: 73.855,
    verified: false,
    approved: true,
    hidden: false,
    breedingStatus: 'available',
    availableForMatching: true,
    createdAt: '2026-10-28',
    ...overrides,
  };
}

export function makePetRow(overrides: Partial<Tables<'pets'>> = {}): Tables<'pets'> {
  return {
    id: 'pet-1',
    owner_id: OTHER,
    pet_name: 'Simba',
    species: 'dog',
    breed: 'Beagle',
    gender: 'male',
    date_of_birth: '2020-01-01',
    photos: [],
    description: null,
    pedigree_certified: false,
    registration_number: null,
    vaccination_up_to_date: true,
    last_vet_checkup: null,
    hip_score: null,
    certificate_url: null,
    certificate_shared: false,
    weight_kg: null,
    coat_color: null,
    litter_ref: null,
    owner_attests_breeding_ready: true,
    breeding_status: 'available',
    stud_fee_type: 'negotiable',
    stud_fee: null,
    location: null,
    lat: 18.52,
    lng: 73.855,
    city: 'Pune',
    verified: false,
    approved: true,
    hidden: false,
    status: 'active',
    created_at: '2026-10-28T10:00:00Z',
    updated_at: '2026-10-28T10:00:00Z',
    ...overrides,
  };
}

export function makeRequest(overrides: Partial<MatchRequest> = {}): MatchRequest {
  return {
    id: 'req-1',
    senderPetId: 'pet-1',
    senderOwnerId: OTHER,
    recipientPetId: 'pet-mine',
    recipientOwnerId: ME,
    message: 'Hello there',
    status: 'new',
    relativeWarning: false,
    createdAt: '2026-12-01T10:00:00Z',
    ...overrides,
  };
}

export function makeProfile(overrides: Partial<MyProfile> = {}): MyProfile {
  return {
    id: ME,
    name: 'Asha Rao',
    city: 'Pune',
    neighborhood: '',
    bio: '',
    phone: '+919876543210',
    matchAlerts: true,
    addressLine: '',
    state: '',
    pincode: '',
    verifiedOwner: false,
    ratingAvg: 0,
    ratingCount: 0,
    ...overrides,
  };
}

export function makeOwner(overrides: Partial<PetOwner> = {}): PetOwner {
  return {
    id: OTHER,
    name: 'Ravi Kumar',
    phone: '',
    city: 'Pune',
    neighborhood: '',
    verifiedOwner: false,
    ratingAverage: 4.5,
    ratingCount: 2,
    ...overrides,
  };
}
