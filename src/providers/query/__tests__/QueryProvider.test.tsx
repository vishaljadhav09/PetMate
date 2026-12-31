import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';
import { act, render, waitFor } from '@testing-library/react-native';
import { createMMKV } from 'react-native-mmkv';
import Toast from 'react-native-toast-message';
import { useFavoritePetIds } from '@/features/pets/hooks/useFavorites';
import { useMatchContact, useMatchRequests } from '@/features/pets/hooks/useMatchRequests';
import { fetchFavoritePetIds } from '@/features/pets/services/favoritesService';
import {
  fetchMatchContact,
  fetchMatchRequests,
} from '@/features/pets/services/matchRequestsService';
import i18n from '@/i18n/config';
import { makeRequest, ME, OTHER } from '@/test-utils/factories';
import { signInAs } from '@/test-utils/render';
import { QueryProvider } from '../QueryProvider';

jest.mock('@/features/pets/services/favoritesService');
jest.mock('@/features/pets/services/matchRequestsService');

const never = () => new Promise<never>(() => undefined);
const seen: { client?: QueryClient; favorites?: string[]; requests?: number; phone?: string } = {};

function Probe() {
  seen.client = useQueryClient();
  seen.favorites = useFavoritePetIds().data;
  seen.requests = useMatchRequests().data?.length;
  seen.phone = useMatchContact('req-1', true).data?.phone;
  return null;
}

describe('QueryProvider', () => {
  beforeEach(() => {
    jest.spyOn(Toast, 'show').mockImplementation(() => undefined);
    jest.mocked(fetchFavoritePetIds).mockResolvedValue(['pet-1']);
    jest.mocked(fetchMatchRequests).mockResolvedValue([makeRequest()]);
    jest.mocked(fetchMatchContact).mockResolvedValue({ name: 'Ravi', phone: '+911111111111' });
  });

  afterEach(async () => {
    act(() => signInAs(null));
    await act(async () => {
      await i18n.changeLanguage('en');
    });
  });

  // BUG-001
  it("does not show one user's favorites, requests or phone numbers to the next user", async () => {
    signInAs(ME);
    render(<Probe />, { wrapper: QueryProvider });
    await waitFor(() => expect(seen.phone).toBe('+911111111111'));

    jest.mocked(fetchFavoritePetIds).mockImplementation(never);
    jest.mocked(fetchMatchRequests).mockImplementation(never);
    jest.mocked(fetchMatchContact).mockImplementation(never);
    act(() => signInAs(null));
    act(() => signInAs(OTHER));

    expect(seen.favorites).toBeUndefined();
    expect(seen.requests).toBeUndefined();
    expect(seen.phone).toBeUndefined();
  });

  // BUG-001
  it('removes private data from the device when the user signs out', async () => {
    signInAs(ME);
    render(<Probe />, { wrapper: QueryProvider });
    await waitFor(() => expect(seen.phone).toBe('+911111111111'));
    const saved = () =>
      createMMKV({ id: 'react-query-storage' }).getString('react-query-cache') ?? '';
    await waitFor(() => expect(saved()).toContain('+911111111111'), { timeout: 3000 });

    act(() => signInAs(null));

    await waitFor(() => expect(saved()).not.toContain('+911111111111'), { timeout: 3000 });
    expect(
      JSON.stringify(
        seen.client
          ?.getQueryCache()
          .getAll()
          .map((q) => q.state.data)
      )
    ).not.toContain('+911111111111');
  });

  // BUG-011
  it('keeps the cache when the language changes', async () => {
    signInAs(ME);
    render(<Probe />, { wrapper: QueryProvider });
    await waitFor(() => expect(seen.favorites).toEqual(['pet-1']));
    const before = seen.client;

    await act(async () => {
      await i18n.changeLanguage('mr');
    });

    expect(seen.client).toBe(before);
  });

  // BUG-012
  it('leaves mutation errors to the screen that handles them', async () => {
    let run: (() => Promise<unknown>) | undefined;
    function Failing() {
      const mutation = useMutation({
        mutationFn: () => Promise.reject(new Error('duplicate key value violates constraint')),
        retry: false,
      });
      run = () => mutation.mutateAsync();
      return null;
    }
    render(<Failing />, { wrapper: QueryProvider });
    await act(async () => {
      await run?.().catch(() => undefined);
    });
    expect(Toast.show).not.toHaveBeenCalled();
  });

  // BUG-018
  it('never repeats a write by itself, so a slow network cannot create duplicates', async () => {
    const write = jest.fn(() => Promise.reject(new Error('Network request failed')));
    let run: (() => Promise<unknown>) | undefined;
    function Failing() {
      const mutation = useMutation({ mutationFn: write });
      run = () => mutation.mutateAsync();
      return null;
    }
    render(<Failing />, { wrapper: QueryProvider });
    await act(async () => {
      await run?.().catch(() => undefined);
    });
    expect(write).toHaveBeenCalledTimes(1);
  });
});
