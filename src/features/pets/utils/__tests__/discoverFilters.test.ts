import { describe, expect, it } from '@jest/globals';
import { countActiveFilters, DEFAULT_DISCOVER_FILTERS } from '../discoverFilters';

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
