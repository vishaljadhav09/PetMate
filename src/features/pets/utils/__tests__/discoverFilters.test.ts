import { describe, expect, it } from '@jest/globals';
import type { Pet } from '../../types';
import {
  applyDiscoverFilters,
  countActiveFilters,
  DEFAULT_DISCOVER_FILTERS,
} from '../discoverFilters';

function makePet(overrides: Partial<Pet> & { id: string }): Pet {
  return {
    ownerId: 'owner-1',
    name: 'Pet',
    species: 'dog',
    breed: 'Labrador Retriever',
    gender: 'female',
    dateOfBirth: '2022-01-01',
    vaccinationUpToDate: true,
    pedigreeCertified: false,
    description: '',
    studTerms: { type: 'negotiable' },
    city: 'Pune',
    photos: [],
    ownerAttestsBreedingReady: true,
    verified: false,
    approved: true,
    hidden: false,
    certificateShared: false,
    breedingStatus: 'available',
    availableForMatching: true,
    distanceKm: 1,
    createdAt: '2024-01-01T00:00:00Z',
    ...overrides,
  };
}

const context = { myBreed: 'Labrador Retriever', ownerRatings: {} };

describe('countActiveFilters', () => {
  it('is zero for the defaults', () => {
    expect(countActiveFilters(DEFAULT_DISCOVER_FILTERS)).toBe(0);
  });

  it('counts each changed filter once', () => {
    expect(
      countActiveFilters({
        ...DEFAULT_DISCOVER_FILTERS,
        radiusKm: 10,
        pedigreeOnly: true,
        sortBy: 'rating',
      })
    ).toBe(2);
  });
});

describe('applyDiscoverFilters', () => {
  const pets = [
    makePet({ id: 'far', distanceKm: 8 }),
    makePet({ id: 'near', distanceKm: 2, pedigreeCertified: true }),
    makePet({ id: 'beagle', distanceKm: 4, breed: 'Beagle', studTerms: { type: 'free' } }),
  ];

  it('orders nearest first by default', () => {
    const ids = applyDiscoverFilters(pets, DEFAULT_DISCOVER_FILTERS, context).map((p) => p.id);
    expect(ids).toEqual(['near', 'beagle', 'far']);
  });

  it('keeps only pedigree-certified pets', () => {
    const result = applyDiscoverFilters(
      pets,
      { ...DEFAULT_DISCOVER_FILTERS, pedigreeOnly: true },
      context
    );
    expect(result.map((p) => p.id)).toEqual(['near']);
  });

  it('keeps only the same breed as the pet being matched', () => {
    const result = applyDiscoverFilters(
      pets,
      { ...DEFAULT_DISCOVER_FILTERS, sameBreedOnly: true },
      context
    );
    expect(result.map((p) => p.id)).toEqual(['near', 'far']);
  });

  it('filters by stud terms', () => {
    const result = applyDiscoverFilters(
      pets,
      { ...DEFAULT_DISCOVER_FILTERS, studTerms: 'free' },
      context
    );
    expect(result.map((p) => p.id)).toEqual(['beagle']);
  });

  it('keeps only saved pets when saved ids are given', () => {
    const result = applyDiscoverFilters(pets, DEFAULT_DISCOVER_FILTERS, {
      ...context,
      savedIds: ['far'],
    });
    expect(result.map((p) => p.id)).toEqual(['far']);
  });

  it('sorts by owner rating, then distance', () => {
    const rated = [
      makePet({ id: 'a', ownerId: 'low', distanceKm: 1 }),
      makePet({ id: 'b', ownerId: 'high', distanceKm: 9 }),
      makePet({ id: 'c', ownerId: 'unrated', distanceKm: 3 }),
    ];
    const result = applyDiscoverFilters(
      rated,
      { ...DEFAULT_DISCOVER_FILTERS, sortBy: 'rating' },
      { ...context, ownerRatings: { low: 3.5, high: 4.9 } }
    );
    expect(result.map((p) => p.id)).toEqual(['b', 'a', 'c']);
  });

  it('puts verified pets first when sorting by verified', () => {
    const mixed = [
      makePet({ id: 'plain', distanceKm: 1 }),
      makePet({ id: 'checked', distanceKm: 6, verified: true }),
    ];
    const result = applyDiscoverFilters(
      mixed,
      { ...DEFAULT_DISCOVER_FILTERS, sortBy: 'verified' },
      context
    );
    expect(result.map((p) => p.id)).toEqual(['checked', 'plain']);
  });
});
