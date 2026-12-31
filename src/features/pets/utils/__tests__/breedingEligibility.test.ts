import { describe, expect, it } from '@jest/globals';
import type { PetSpecies } from '../../types';
import { ageInMonths, ageLabel, isBreedingEligible } from '../breedingEligibility';

const on = (iso: string) => new Date(`${iso}T12:00:00`);

describe('ageInMonths', () => {
  // BUG-006
  it('counts a month only once its day is reached, like the database', () => {
    expect(ageInMonths('2025-06-20', on('2026-06-19'))).toBe(11);
    expect(ageInMonths('2025-06-20', on('2026-06-20'))).toBe(12);
  });

  it('labels age in years and months and never goes negative', () => {
    expect(ageLabel('2023-01-10', on('2026-04-11'))).toEqual({ years: 3, months: 3 });
    expect(ageLabel('2027-01-01', on('2026-04-11'))).toEqual({ years: 0, months: 0 });
  });
});

describe('isBreedingEligible', () => {
  it.each<[PetSpecies, number]>([
    ['dog', 12],
    ['cat', 10],
    ['rabbit', 6],
    ['bird', 12],
    ['horse', 36],
    ['other', 12],
  ])('%s needs %i months', (species, months) => {
    const now = on('2026-06-15');
    const born = (age: number) => {
      const date = new Date(Date.UTC(2026, 5 - age, 15));
      return date.toISOString().slice(0, 10);
    };
    expect(isBreedingEligible({ species, breed: 'x', dateOfBirth: born(months) }, now)).toBe(true);
    expect(isBreedingEligible({ species, breed: 'x', dateOfBirth: born(months - 1) }, now)).toBe(
      false
    );
  });

  // BUG-006
  it.each([
    ['Labrador Retriever', '2025-01-15', '2024-12-15'],
    ['german shepherd', '2025-01-15', '2024-12-15'],
    ['Great Dane', '2024-07-15', '2024-06-15'],
  ])('applies the longer minimum for %s', (breed, tooYoung, oldEnough) => {
    const now = on('2026-06-15');
    expect(isBreedingEligible({ species: 'dog', breed, dateOfBirth: tooYoung }, now)).toBe(false);
    expect(isBreedingEligible({ species: 'dog', breed, dateOfBirth: oldEnough }, now)).toBe(true);
  });
});
