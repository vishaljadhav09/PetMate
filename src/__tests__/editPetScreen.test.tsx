import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { deletePet, fetchPetAddress, fetchPetById } from '@/features/pets/services/petsService';
import { makePet, ME } from '@/test-utils/factories';
import { renderWithProviders, signInAs } from '@/test-utils/render';
import EditPetScreen from '~/(main)/pet/[id]/edit';

const mockRouter = { back: jest.fn(), canGoBack: () => true };
jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  useLocalSearchParams: () => ({ id: 'pet-1' }),
}));
jest.mock('@/features/pets/services/petsService');

describe('Edit pet', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    signInAs(ME);
    jest.mocked(fetchPetById).mockResolvedValue(makePet({ ownerId: ME }));
    jest.mocked(fetchPetAddress).mockResolvedValue(null);
  });

  // BUG-005
  it('shows Retry when the address cannot be loaded', async () => {
    jest.mocked(fetchPetAddress).mockRejectedValue(new Error('Network request failed'));
    renderWithProviders(<EditPetScreen />);
    fireEvent.press(await screen.findByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(fetchPetAddress).toHaveBeenCalledTimes(2));
  });

  it('deletes only after confirming', async () => {
    renderWithProviders(<EditPetScreen />);
    fireEvent.press(await screen.findByRole('button', { name: /delete/i }));
    expect(deletePet).not.toHaveBeenCalled();
    const buttons = await screen.findAllByRole('button', { name: /delete/i });
    fireEvent.press(buttons[buttons.length - 1]);
    await waitFor(() => expect(deletePet).toHaveBeenCalledWith('pet-1'));
  });
});
