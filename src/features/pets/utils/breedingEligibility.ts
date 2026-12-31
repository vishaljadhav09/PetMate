import { parseIsoDay } from '@/utils/dateInput';
import type { Pet, PetSpecies } from '../types/pet.types';

/** Minimum age, in months, before a pet of each species is eligible for match requests. */
export const BREEDING_MIN_AGE_MONTHS: Record<PetSpecies, number> = {
  dog: 12,
  cat: 10,
  rabbit: 6,
  bird: 12,
  horse: 36,
  other: 12,
};

/** Larger breeds mature later. Mirrors the `breed_age_overrides` table (keys are lower-case). */
const BREED_MIN_AGE_MONTHS: Partial<Record<PetSpecies, Record<string, number>>> = {
  dog: { 'great dane': 24, 'german shepherd': 18, 'labrador retriever': 18 },
};

export function minBreedingAgeMonths(species: PetSpecies, breed: string): number {
  const override = BREED_MIN_AGE_MONTHS[species]?.[breed.trim().toLowerCase()];
  return override ?? BREEDING_MIN_AGE_MONTHS[species];
}

/** Age in full months: a month counts once its day is reached, as in the database. */
export function ageInMonths(dateOfBirth: string, now: Date = new Date()): number {
  const dob = parseIsoDay(dateOfBirth);
  if (!dob) return 0;
  const months = (now.getFullYear() - dob.year) * 12 + (now.getMonth() + 1 - dob.month);
  return now.getDate() < dob.day ? months - 1 : months;
}

/**
 * Whether a pet has reached the minimum breeding age for its species and breed. Computed
 * from `dateOfBirth` at read time (rather than stored) so it stays correct as
 * the pet ages, instead of only being accurate at creation time.
 */
export function isBreedingEligible(
  pet: Pick<Pet, 'species' | 'breed' | 'dateOfBirth'>,
  now?: Date
): boolean {
  return ageInMonths(pet.dateOfBirth, now) >= minBreedingAgeMonths(pet.species, pet.breed);
}

export function ageLabel(dateOfBirth: string, now?: Date): { years: number; months: number } {
  const totalMonths = Math.max(0, ageInMonths(dateOfBirth, now));
  return { years: Math.floor(totalMonths / 12), months: totalMonths % 12 };
}
