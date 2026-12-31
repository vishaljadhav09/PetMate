import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { fetchFavoritePetIds } from '@/features/pets/services/favoritesService';
import { fetchMatchRequests } from '@/features/pets/services/matchRequestsService';
import { fetchPetById, fetchPetOwner, fetchPets } from '@/features/pets/services/petsService';
import { makeOwner, makePet, makeRequest, ME, OTHER } from '@/test-utils/factories';
import { renderWithProviders, signInAs } from '@/test-utils/render';
import PetDetailScreen from '~/(main)/pet/[id]';

jest.mock('@/features/pets/services/petsService');
jest.mock('@/features/pets/services/favoritesService');
jest.mock('@/features/pets/services/matchRequestsService');
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
  useLocalSearchParams: () => ({ id: 'pet-1' }),
}));

const mine = makePet({ id: 'pet-mine', ownerId: ME, name: 'Bella', gender: 'female' });

describe('pet detail screen', () => {
  beforeEach(() => {
    signInAs(ME);
    jest.mocked(fetchPetById).mockReset().mockResolvedValue(makePet());
    jest.mocked(fetchPets).mockResolvedValue([mine]);
    jest.mocked(fetchPetOwner).mockResolvedValue(makeOwner());
    jest.mocked(fetchFavoritePetIds).mockResolvedValue([]);
    jest.mocked(fetchMatchRequests).mockResolvedValue([]);
  });

  const sent = (overrides: Parameters<typeof makeRequest>[0]) =>
    makeRequest({
      senderPetId: 'pet-mine',
      senderOwnerId: ME,
      recipientPetId: 'pet-1',
      recipientOwnerId: OTHER,
      ...overrides,
    });

  it('offers a match request for a compatible pet', async () => {
    renderWithProviders(<PetDetailScreen />);
    expect(await screen.findByRole('button', { name: 'Request match for Bella' })).toBeEnabled();
  });

  it('explains why a request is blocked', async () => {
    jest.mocked(fetchPets).mockResolvedValue([{ ...mine, gender: 'male' }]);
    renderWithProviders(<PetDetailScreen />);
    expect(await screen.findByRole('button', { name: 'Request match for Bella' })).toBeDisabled();
  });

  it('allows a new request after an earlier one was declined', async () => {
    jest.mocked(fetchMatchRequests).mockResolvedValue([sent({ status: 'declined' })]);
    renderWithProviders(<PetDetailScreen />);
    expect(await screen.findByRole('button', { name: 'Request match for Bella' })).toBeEnabled();
  });

  // BUG-007
  it.each(['new', 'accepted'] as const)(
    'does not offer a second request while one is %s',
    async (status) => {
      jest.mocked(fetchMatchRequests).mockResolvedValue([sent({ status })]);
      renderWithProviders(<PetDetailScreen />);
      await screen.findByText('Ravi Kumar');
      await waitFor(() =>
        expect(screen.queryByRole('button', { name: 'Request match for Bella' })).toBeNull()
      );
    }
  );

  // BUG-005
  it('says so when the pet is no longer available', async () => {
    jest.mocked(fetchPetById).mockRejectedValue({ code: 'PGRST116', message: 'no rows' });
    renderWithProviders(<PetDetailScreen />);
    expect(await screen.findByText('This pet is no longer available')).toBeTruthy();
  });

  // BUG-005
  it('offers a retry when loading fails', async () => {
    jest.mocked(fetchPetById).mockRejectedValueOnce(new Error('Network request failed'));
    renderWithProviders(<PetDetailScreen />);
    fireEvent.press(await screen.findByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Ravi Kumar')).toBeTruthy();
  });
});
