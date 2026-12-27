import type { PetSpecies } from '../../types/pet.types';

export type PetPortraitVariant =
  | 'bulldog'
  | 'labrador'
  | 'golden_retriever'
  | 'beagle'
  | 'german_shepherd'
  | 'pug'
  | 'persian_cat'
  | 'siamese_cat'
  | 'generic';

/** Tile tint behind each illustration (artwork colors, not UI chrome). */
export const PORTRAIT_TINTS: Record<PetPortraitVariant, string> = {
  bulldog: '#F4EAE0',
  labrador: '#EFE9DC',
  golden_retriever: '#F5ECDD',
  beagle: '#F2E7DF',
  german_shepherd: '#EAE6DF',
  pug: '#F2ECE3',
  persian_cat: '#EDE9F2',
  siamese_cat: '#EAEAF0',
  generic: '#F2ECE1',
};

const BREED_KEYWORDS: [string, PetPortraitVariant][] = [
  ['bulldog', 'bulldog'],
  ['boxer', 'bulldog'],
  ['labrador', 'labrador'],
  ['golden', 'golden_retriever'],
  ['beagle', 'beagle'],
  ['shepherd', 'german_shepherd'],
  ['doberman', 'german_shepherd'],
  ['rottweiler', 'german_shepherd'],
  ['pug', 'pug'],
  ['shih', 'pug'],
  ['persian', 'persian_cat'],
  ['himalayan', 'persian_cat'],
  ['british', 'persian_cat'],
  ['siamese', 'siamese_cat'],
  ['bengal', 'siamese_cat'],
];

const DOG_FALLBACKS: PetPortraitVariant[] = ['labrador', 'golden_retriever', 'beagle', 'pug'];

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) {
    h = (h * 31 + value.charCodeAt(i)) % 1000003;
  }
  return h;
}

/** Picks the illustration from the breed name, falling back to a stable one per pet. */
export function portraitVariantFor(
  species: PetSpecies,
  breed: string,
  seed: string
): PetPortraitVariant {
  const normalized = breed.toLowerCase();
  const match = BREED_KEYWORDS.find(([keyword]) => normalized.includes(keyword));
  if (match) return match[1];
  if (species === 'dog') return DOG_FALLBACKS[hash(seed) % DOG_FALLBACKS.length];
  if (species === 'cat') return hash(seed) % 2 === 0 ? 'persian_cat' : 'siamese_cat';
  return 'generic';
}
