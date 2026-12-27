import type { PetOwner } from '../types';

/** "Neighborhood, City" of an owner, or the pet's city while no neighborhood is known. */
export function ownerPlace(owner: PetOwner | undefined, petCity = ''): string {
  if (owner?.neighborhood) {
    return [owner.neighborhood, owner.city].filter(Boolean).join(', ');
  }
  return petCity || owner?.city || '';
}
