import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { fetchFavoritePetIds } from '@/features/pets/services/favoritesService';
import { fetchMatchRequests } from '@/features/pets/services/matchRequestsService';
import { fetchPets } from '@/features/pets/services/petsService';
import { fetchRatingsForUser } from '@/features/pets/services/ratingsService';
import { fetchMyProfile, setMatchAlerts } from '@/features/profile/services/profileService';
import { makeProfile, ME } from '@/test-utils/factories';
import { renderWithProviders, signInAs } from '@/test-utils/render';
import ProfileTab from '~/(main)/(tabs)/profile';

jest.mock('@/features/profile/services/profileService');
jest.mock('@/features/pets/services/favoritesService');
jest.mock('@/features/pets/services/matchRequestsService');
jest.mock('@/features/pets/services/petsService');
jest.mock('@/features/pets/services/ratingsService');

describe('profile screen', () => {
  beforeEach(() => {
    signInAs(ME);
    jest.mocked(fetchMyProfile).mockReset().mockResolvedValue(makeProfile());
    jest.mocked(setMatchAlerts).mockReset().mockResolvedValue(undefined);
    jest.mocked(fetchPets).mockResolvedValue([]);
    jest.mocked(fetchFavoritePetIds).mockResolvedValue([]);
    jest.mocked(fetchMatchRequests).mockResolvedValue([]);
    jest.mocked(fetchRatingsForUser).mockResolvedValue([]);
  });

  // BUG-014
  it('names the match alerts switch for screen readers', async () => {
    renderWithProviders(<ProfileTab />);
    const toggle = await screen.findByRole('switch', { name: 'Match request alerts' });
    fireEvent.press(toggle);
    await waitFor(() => expect(setMatchAlerts).toHaveBeenCalledWith(ME, false));
  });

  // BUG-005
  it('offers a retry and sign out when the profile cannot be loaded', async () => {
    jest.mocked(fetchMyProfile).mockRejectedValueOnce(new Error('Network request failed'));
    renderWithProviders(<ProfileTab />);
    expect(await screen.findByRole('button', { name: 'Sign out' })).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Asha Rao')).toBeTruthy();
  });
});
