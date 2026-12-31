import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { fetchFavoritePetIds } from '@/features/pets/services/favoritesService';
import { fetchNearbyPets, fetchPetOwner, fetchPets } from '@/features/pets/services/petsService';
import { DEFAULT_DISCOVER_FILTERS } from '@/features/pets/utils/discoverFilters';
import { fetchMyProfile } from '@/features/profile/services/profileService';
import { makeOwner, makePet, makeProfile, ME } from '@/test-utils/factories';
import { renderWithProviders, signInAs } from '@/test-utils/render';
import DiscoverTab from '~/(main)/(tabs)/index';

jest.mock('@/features/profile/services/profileService');
jest.mock('@/features/pets/services/favoritesService');
jest.mock('@/features/pets/services/petsService');

const mine = makePet({ id: 'pet-mine', ownerId: ME, name: 'Bella', gender: 'female' });
const nearbyPets = (size: number) =>
  Array.from({ length: size }, (_, index) => makePet({ id: `p${index}`, name: `Dog ${index}` }));

describe('Discover', () => {
  beforeEach(() => {
    signInAs(ME);
    jest.mocked(fetchPets).mockReset().mockResolvedValue([mine]);
    jest.mocked(fetchNearbyPets).mockReset().mockResolvedValue({ pets: [], total: 0 });
    jest.mocked(fetchPetOwner).mockResolvedValue(makeOwner());
    jest.mocked(fetchFavoritePetIds).mockResolvedValue([]);
    jest.mocked(fetchMyProfile).mockResolvedValue(makeProfile());
  });

  it('searches around the matching pet and shows the count', async () => {
    jest.mocked(fetchNearbyPets).mockResolvedValue({ pets: nearbyPets(2), total: 2 });
    renderWithProviders(<DiscoverTab />);
    expect(await screen.findByText('2 compatible pets')).toBeTruthy();
    expect(fetchNearbyPets).toHaveBeenCalledWith(
      expect.objectContaining({
        lat: 18.52,
        lng: 73.855,
        filters: DEFAULT_DISCOVER_FILTERS,
        myPetId: 'pet-mine',
      })
    );
  });

  it('asks for a pet when none can be matched', async () => {
    jest.mocked(fetchPets).mockResolvedValue([]);
    renderWithProviders(<DiscoverTab />);
    expect(await screen.findByRole('button', { name: 'Add Pet' })).toBeTruthy();
  });

  // BUG-020
  it('does not tell owners to add a pet when their pets failed to load', async () => {
    jest.mocked(fetchPets).mockRejectedValue(new Error('Network request failed'));
    renderWithProviders(<DiscoverTab />);
    expect(await screen.findByRole('button', { name: 'Retry' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Add Pet' })).toBeNull();
  });

  // BUG-008 and BUG-056: the server filters and counts, so later pages are covered too
  it('shows the total of all pages and lets the server apply "Saved"', async () => {
    const saved = makePet({ id: 'saved', name: 'Rocky' });
    jest
      .mocked(fetchNearbyPets)
      .mockImplementation(async ({ savedOnly }) =>
        savedOnly ? { pets: [saved], total: 1 } : { pets: nearbyPets(30), total: 101 }
      );
    renderWithProviders(<DiscoverTab />);
    expect(await screen.findByText('101 compatible pets')).toBeTruthy();
    fireEvent.press(screen.getByText('Saved'));
    await waitFor(() => expect(screen.getByText('1 compatible pet')).toBeTruthy());
  });

  // BUG-032
  it('offers a retry instead of "no matches" when the search fails', async () => {
    jest.mocked(fetchNearbyPets).mockRejectedValue({ message: 'TypeError: Failed to fetch' });
    renderWithProviders(<DiscoverTab />);
    expect(await screen.findByRole('button', { name: 'Retry' })).toBeTruthy();
    expect(screen.queryByText('0 compatible pets')).toBeNull();
  });
});
