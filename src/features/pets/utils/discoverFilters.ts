import type { Pet, StudTermsType } from '../types';

export type DiscoverSort = 'nearest' | 'rating' | 'verified';
export type StudTermsFilter = 'all' | StudTermsType;

export interface DiscoverFilters {
  radiusKm: number;
  verifiedOnly: boolean;
  vaccinatedOnly: boolean;
  pedigreeOnly: boolean;
  sameBreedOnly: boolean;
  studTerms: StudTermsFilter;
  sortBy: DiscoverSort;
}

export const DEFAULT_DISCOVER_FILTERS: DiscoverFilters = {
  radiusKm: 25,
  verifiedOnly: false,
  vaccinatedOnly: false,
  pedigreeOnly: false,
  sameBreedOnly: false,
  studTerms: 'all',
  sortBy: 'nearest',
};

export const RADIUS_PRESETS_KM = [2, 5, 10, 25, 50] as const;
export const RADIUS_MIN_KM = 2;
export const RADIUS_MAX_KM = 50;
export const STUD_TERMS_FILTER_OPTIONS: StudTermsFilter[] = [
  'all',
  'free',
  'pickOfLitter',
  'negotiable',
  'fixedFee',
];
export const DISCOVER_SORT_OPTIONS: DiscoverSort[] = ['nearest', 'verified', 'rating'];

/** How many filters narrow the results (sort order doesn't); drives the filter button badge. */
export function countActiveFilters(filters: DiscoverFilters): number {
  const defaults = DEFAULT_DISCOVER_FILTERS;
  return [
    filters.radiusKm !== defaults.radiusKm,
    filters.verifiedOnly,
    filters.vaccinatedOnly,
    filters.pedigreeOnly,
    filters.sameBreedOnly,
    filters.studTerms !== defaults.studTerms,
  ].filter(Boolean).length;
}

export interface DiscoverContext {
  /** Breed of the pet being matched for, used by "same breed only". */
  myBreed: string;
  /** Owner id → average rating. Owners without an entry sort as unrated. */
  ownerRatings: Record<string, number>;
  /** When set, only pets with these ids are kept (the "Saved" quick filter). */
  savedIds?: string[];
}

function firstWord(value: string): string {
  return value.trim().toLowerCase().split(/\s+/)[0] ?? '';
}

function distanceOf(pet: Pet): number {
  return pet.distanceKm ?? Number.POSITIVE_INFINITY;
}

/**
 * Applies the filters the server does not handle (pedigree, same breed, stud terms, saved) and
 * orders the result. Verified, vaccinated and radius are enforced by the `nearby_pets` function.
 */
export function applyDiscoverFilters(
  pets: Pet[],
  filters: DiscoverFilters,
  context: DiscoverContext
): Pet[] {
  const myBreedKey = firstWord(context.myBreed);

  const kept = pets.filter((pet) => {
    if (filters.pedigreeOnly && !pet.pedigreeCertified) return false;
    if (filters.sameBreedOnly && !pet.breed.toLowerCase().includes(myBreedKey)) return false;
    if (filters.studTerms !== 'all' && pet.studTerms.type !== filters.studTerms) return false;
    if (context.savedIds && !context.savedIds.includes(pet.id)) return false;
    return true;
  });

  return kept.sort((a, b) => {
    if (filters.sortBy === 'rating') {
      const byRating =
        (context.ownerRatings[b.ownerId] ?? 0) - (context.ownerRatings[a.ownerId] ?? 0);
      return byRating || distanceOf(a) - distanceOf(b);
    }
    if (filters.sortBy === 'verified' && a.verified !== b.verified) {
      return a.verified ? -1 : 1;
    }
    return distanceOf(a) - distanceOf(b);
  });
}
