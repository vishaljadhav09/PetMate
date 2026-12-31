import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, waitFor } from '@testing-library/react-native';
import { useMyProfile, useSetMatchAlerts } from '@/features/profile/hooks/useProfile';
import { fetchMyProfile, setMatchAlerts } from '@/features/profile/services/profileService';
import { makePet, makeProfile, makeRequest, ME } from '@/test-utils/factories';
import { renderHookWithProviders, signInAs } from '@/test-utils/render';
import { addFavorite, fetchFavoritePetIds, removeFavorite } from '../../services/favoritesService';
import { fetchMatchRequests, respondToMatchRequest } from '../../services/matchRequestsService';
import { fetchNearbyPets } from '../../services/petsService';
import { DEFAULT_DISCOVER_FILTERS } from '../../utils/discoverFilters';
import { useFavoritePetIds, useToggleFavorite } from '../useFavorites';
import { useMatchRequests, useNewInboxCount, useRespondToMatchRequest } from '../useMatchRequests';
import { useNearbyPets } from '../usePets';

jest.mock('../../services/favoritesService');
jest.mock('../../services/matchRequestsService');
jest.mock('../../services/petsService', () => ({
  ...(jest.createMockFromModule('../../services/petsService') as object),
  NEARBY_PAGE_SIZE: 30,
}));
jest.mock('@/features/profile/services/profileService');

const pending = () => new Promise<never>(() => undefined);

beforeEach(() => {
  jest.resetAllMocks();
  signInAs(ME);
});

describe('favorites', () => {
  const useBoth = () => ({ list: useFavoritePetIds().data, toggle: useToggleFavorite() });

  it('shows the change at once and undoes it when saving fails', async () => {
    jest.mocked(fetchFavoritePetIds).mockResolvedValue(['a']);
    let fail: (error: Error) => void = () => undefined;
    jest.mocked(addFavorite).mockReturnValue(new Promise((_, reject) => (fail = reject)));
    const { result } = renderHookWithProviders(useBoth);
    await waitFor(() => expect(result.current.list).toEqual(['a']));

    act(() => result.current.toggle.mutate({ petId: 'b', isFavorite: false }));
    await waitFor(() => expect(result.current.list).toEqual(['b', 'a']));
    act(() => fail(new Error('offline')));
    await waitFor(() => expect(result.current.list).toEqual(['a']));
  });

  it('removes a favorite', async () => {
    jest.mocked(fetchFavoritePetIds).mockResolvedValue(['a']);
    jest.mocked(removeFavorite).mockImplementation(pending);
    const { result } = renderHookWithProviders(useBoth);
    await waitFor(() => expect(result.current.list).toEqual(['a']));
    act(() => result.current.toggle.mutate({ petId: 'a', isFavorite: true }));
    await waitFor(() => expect(result.current.list).toEqual([]));
  });
});

describe('saved results', () => {
  it('searches again after a favorite changed, but only when "Saved" is on', async () => {
    jest.mocked(fetchFavoritePetIds).mockResolvedValue([]);
    jest.mocked(addFavorite).mockResolvedValue(undefined);
    jest.mocked(fetchNearbyPets).mockResolvedValue({ pets: [], total: 0 });
    const args = { lat: 1, lng: 2, filters: DEFAULT_DISCOVER_FILTERS };
    const { result } = renderHookWithProviders(() => ({
      all: useNearbyPets({ ...args, savedOnly: false }),
      saved: useNearbyPets({ ...args, savedOnly: true }),
      toggle: useToggleFavorite(),
    }));
    await waitFor(() => expect(fetchNearbyPets).toHaveBeenCalledTimes(2));
    act(() => result.current.toggle.mutate({ petId: 'a', isFavorite: false }));
    await waitFor(() => expect(fetchNearbyPets).toHaveBeenCalledTimes(3));
    expect(jest.mocked(fetchNearbyPets).mock.lastCall?.[0].savedOnly).toBe(true);
  });
});

describe('match requests', () => {
  it('counts only new requests sent to me', async () => {
    jest
      .mocked(fetchMatchRequests)
      .mockResolvedValue([
        makeRequest({ id: '1' }),
        makeRequest({ id: '2', status: 'accepted' }),
        makeRequest({ id: '3', recipientOwnerId: 'x', senderOwnerId: ME }),
      ]);
    const { result } = renderHookWithProviders(useNewInboxCount);
    await waitFor(() => expect(result.current).toBe(1));
  });

  it('answers optimistically and rolls back on failure', async () => {
    jest.mocked(fetchMatchRequests).mockResolvedValue([makeRequest()]);
    let fail: (error: Error) => void = () => undefined;
    jest.mocked(respondToMatchRequest).mockReturnValue(new Promise((_, reject) => (fail = reject)));
    const { result } = renderHookWithProviders(() => ({
      status: useMatchRequests().data?.[0].status,
      respond: useRespondToMatchRequest(),
    }));
    await waitFor(() => expect(result.current.status).toBe('new'));
    act(() => result.current.respond.mutate({ id: 'req-1', status: 'accepted' }));
    await waitFor(() => expect(result.current.status).toBe('accepted'));
    act(() => fail(new Error('no')));
    await waitFor(() => expect(result.current.status).toBe('new'));
  });
});

describe('nearby pets', () => {
  it('asks for another page only while the server has more', async () => {
    jest.mocked(fetchNearbyPets).mockImplementation(async ({ page }) => ({
      pets: Array.from({ length: 30 }, (_, i) => makePet({ id: `${page}-${i}` })),
      total: 60,
    }));
    const { result } = renderHookWithProviders(() =>
      useNearbyPets({ lat: 1, lng: 2, filters: DEFAULT_DISCOVER_FILTERS })
    );
    await waitFor(() => expect(result.current.hasNextPage).toBe(true));
    await act(async () => {
      await result.current.fetchNextPage();
    });
    await waitFor(() => expect(result.current.data?.pages.flat()).toHaveLength(2));
    expect(result.current.hasNextPage).toBe(false);
  });

  it('waits until there is a place to search from', () => {
    const { result } = renderHookWithProviders(() => useNearbyPets(undefined));
    expect(result.current.fetchStatus).toBe('idle');
    expect(fetchNearbyPets).not.toHaveBeenCalled();
  });
});

describe('match alerts', () => {
  it('flips at once and back when saving fails', async () => {
    jest.mocked(fetchMyProfile).mockResolvedValue(makeProfile());
    let fail: (error: Error) => void = () => undefined;
    jest.mocked(setMatchAlerts).mockReturnValue(new Promise((_, reject) => (fail = reject)));
    const { result } = renderHookWithProviders(() => ({
      on: useMyProfile().data?.matchAlerts,
      set: useSetMatchAlerts(),
    }));
    await waitFor(() => expect(result.current.on).toBe(true));
    act(() => result.current.set.mutate(false));
    await waitFor(() => expect(result.current.on).toBe(false));
    act(() => fail(new Error('no')));
    await waitFor(() => expect(result.current.on).toBe(true));
  });
});
