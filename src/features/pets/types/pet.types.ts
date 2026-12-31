export type PetSpecies = 'dog' | 'cat' | 'bird' | 'rabbit' | 'horse' | 'other';

export type PetGender = 'male' | 'female';

export type StudTermsType = 'fixedFee' | 'negotiable' | 'pickOfLitter' | 'free';

export interface StudTerms {
  type: StudTermsType;
  /** Only meaningful when `type === 'fixedFee'`. */
  feeAmount?: number;
}

export type BreedingStatus = 'available' | 'resting' | 'matched' | 'not_available';

export interface Pet {
  id: string;
  ownerId: string;
  name: string;
  species: PetSpecies;
  breed: string;
  gender: PetGender;
  /** ISO date string, e.g. '2023-05-14'. */
  dateOfBirth: string;
  vaccinationUpToDate: boolean;
  pedigreeCertified: boolean;
  /** Only meaningful when `pedigreeCertified` is true. Missing if the owner keeps it private. */
  registrationNumber?: string;
  description: string;
  weightKg?: number;
  coatColor?: string;
  studTerms: StudTerms;
  city: string;
  /** Up to 4 image URLs (Cloudinary). */
  photos: string[];
  /** ISO date of the last vet checkup. */
  lastVetCheckup?: string;
  hipScore?: string;
  /** Path of the private health/pedigree document in the `pet-certificates` bucket, if you may see it. */
  certificatePath?: string;
  /** Owner lets other signed-in users view the certificate. */
  certificateShared: boolean;
  /** Optional shared litter/parent reference, used only for the close-relative advisory. */
  litterRef?: string;
  /** Owner confirms the pet is healthy and ready for breeding. Required to be available. */
  ownerAttestsBreedingReady: boolean;
  /** Approximate (about 500 m grid) coordinates, set by the server. Read-only. */
  lat?: number;
  lng?: number;
  /** Set by an admin after reviewing the certificate. Read-only. */
  verified: boolean;
  /** False while the listing waits for admin approval. Read-only. */
  approved: boolean;
  /** True when an admin or the report auto-hide removed the listing. Read-only. */
  hidden: boolean;
  /** Owner-controlled status. Only `available` pets appear in Discover and accept requests. */
  breedingStatus: BreedingStatus;
  /**
   * `breedingStatus === 'available'`. Independent of the derived age-eligibility check — see
   * `isBreedingEligible` in `utils/breedingEligibility.ts`.
   */
  availableForMatching: boolean;
  /** Distance from the current user, in kilometers. Only set for nearby/discovery results. */
  distanceKm?: number;
  createdAt: string;
}

/** Private street address of a pet. Only the owner (and admins) can read it; others see the city. */
export interface PetAddress {
  addressLine: string;
  state: string;
  pincode: string;
}

export type CreatePetData = Omit<
  Pet,
  | 'id'
  | 'ownerId'
  | 'createdAt'
  | 'distanceKm'
  | 'verified'
  | 'approved'
  | 'hidden'
  | 'lat'
  | 'lng'
  | 'availableForMatching'
> & {
  /** Where the pet lives. The server snaps it to a ~500 m grid before storing. */
  location: { lat: number; lng: number };
};
export type UpdatePetData = Partial<CreatePetData>;

export interface PetFilters {
  /** Restrict to these pet ids, e.g. the user's favorites. */
  ids?: string[];
  ownerId?: string;
  excludeOwnerId?: string;
  species?: PetSpecies;
  gender?: PetGender;
  breedQuery?: string;
  verifiedOnly?: boolean;
}
