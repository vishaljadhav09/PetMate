import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, waitFor } from '@testing-library/react-native';
import { fetchPets } from '@/features/pets/services/petsService';
import { fetchMyProfile } from '@/features/profile/services/profileService';
import { useAuthStore } from '@/providers/auth/authStore';
import { makePet, makeProfile, ME } from '@/test-utils/factories';
import { renderHookWithProviders, signInAs } from '@/test-utils/render';
import { clear } from '@/utils/storage';
import { useOnboarding } from '../useOnboarding';

jest.mock('@/features/pets/services/petsService');
jest.mock('@/features/profile/services/profileService');

const profile = jest.mocked(fetchMyProfile);
const pets = jest.mocked(fetchPets);

describe('useOnboarding', () => {
  beforeEach(() => {
    clear();
    signInAs(ME);
    profile.mockReset().mockResolvedValue(makeProfile());
    pets.mockReset().mockResolvedValue([]);
  });

  it('starts with the profile when the city is missing', async () => {
    profile.mockResolvedValue(makeProfile({ city: '' }));
    const { result } = renderHookWithProviders(useOnboarding);
    expect(result.current.step).toBe('loading');
    await waitFor(() => expect(result.current.step).toBe('profile'));
  });

  it('asks for a first pet, and never again once finished', async () => {
    const { result } = renderHookWithProviders(useOnboarding);
    await waitFor(() => expect(result.current.step).toBe('pet'));
    act(() => result.current.finish());
    expect(result.current.step).toBe('done');
    const again = renderHookWithProviders(useOnboarding);
    expect(again.result.current.step).toBe('done');
  });

  it('skips setup for someone who already has a pet', async () => {
    pets.mockResolvedValue([makePet({ ownerId: ME })]);
    const { result } = renderHookWithProviders(useOnboarding);
    await waitFor(() => expect(result.current.step).toBe('done'));
  });

  it('does not lock anyone out when loading fails', async () => {
    profile.mockRejectedValue(new Error('offline'));
    pets.mockRejectedValue(new Error('offline'));
    const { result } = renderHookWithProviders(useOnboarding);
    await waitFor(() => expect(result.current.step).toBe('done'));
  });

  it('remembers completion per account', async () => {
    const { result } = renderHookWithProviders(useOnboarding);
    await waitFor(() => expect(result.current.step).toBe('pet'));
    act(() => result.current.finish());
    act(() => signInAs('someone-else'));
    await waitFor(() => expect(result.current.step).toBe('pet'));
  });

  // BUG-033
  it('waits while the saved session is still being read', () => {
    signInAs(null);
    useAuthStore.setState({ isLoading: true });
    const { result } = renderHookWithProviders(useOnboarding);
    expect(result.current.step).toBe('loading');
  });

  // BUG-034
  it('stays open when a screen retries the data that failed', async () => {
    profile.mockRejectedValue(new Error('offline'));
    pets.mockRejectedValue(new Error('offline'));
    const { result, client } = renderHookWithProviders(useOnboarding);
    await waitFor(() => expect(result.current.step).toBe('done'));
    pets.mockReturnValue(new Promise(() => undefined));
    act(() => {
      client.refetchQueries();
    });
    await waitFor(() => expect(client.isFetching()).toBeGreaterThan(0));
    expect(result.current.step).toBe('done');
  });
});
