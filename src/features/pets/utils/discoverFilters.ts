import type { StudTermsType } from '../types';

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
