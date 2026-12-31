import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import NetInfo from '@react-native-community/netinfo';
import { act, renderHook } from '@testing-library/react-native';
import * as Location from 'expo-location';
import Toast from 'react-native-toast-message';
import i18n from '@/i18n/config';
import { useAuthStore } from '@/providers/auth/authStore';
import { signInAs } from '@/test-utils/render';
import { useCurrentLocation } from '../useCurrentLocation';
import { useDebouncedValue } from '../useDebouncedValue';
import { useNetworkStatus } from '../useNetworkStatus';
import { useProtectedRoute } from '../useProtectedRoute';

const mockReplace = jest.fn();
const mockRoute = { segments: ['(main)'] };
const mockRouter = { replace: mockReplace };
jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  useSegments: () => mockRoute.segments,
}));

describe('useProtectedRoute', () => {
  beforeEach(() => {
    mockReplace.mockClear();
    mockRoute.segments = ['(main)'];
    useAuthStore.setState({ session: null, isLoading: false });
  });

  it('sends signed-out visitors to login', () => {
    renderHook(useProtectedRoute);
    expect(mockReplace).toHaveBeenCalledWith('/(auth)/login');
  });

  it('waits while the session loads', () => {
    useAuthStore.setState({ isLoading: true });
    renderHook(useProtectedRoute);
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('takes signed-in users off the login screen', () => {
    mockRoute.segments = ['(auth)'];
    const session = { user: { id: 'me' } } as ReturnType<typeof useAuthStore.getState>['session'];
    useAuthStore.setState({ session });
    renderHook(useProtectedRoute);
    expect(mockReplace).toHaveBeenCalledWith('/(main)/(tabs)');
    signInAs(null);
  });
});

describe('useCurrentLocation', () => {
  const geocode = jest.mocked(Location.geocodeAsync);
  const address = { addressLine: '12 MG Road', city: 'Pune', state: 'MH', pincode: '411001' };

  it('reads the position when allowed', async () => {
    const { result } = renderHook(useCurrentLocation);
    await act(async () => {
      await result.current.request();
    });
    expect(result.current).toMatchObject({
      status: 'granted',
      coordinates: { lat: 18.52, lng: 73.85 },
    });
  });

  it('reports a refusal and a failure', async () => {
    type Permission = Awaited<ReturnType<typeof Location.getForegroundPermissionsAsync>>;
    jest
      .mocked(Location.getForegroundPermissionsAsync)
      .mockResolvedValueOnce({ granted: false } as Permission);
    const { result } = renderHook(useCurrentLocation);
    await act(async () => {
      await result.current.locate();
    });
    expect(result.current.status).toBe('denied');
    jest.mocked(Location.getCurrentPositionAsync).mockRejectedValueOnce(new Error('gps off'));
    await act(async () => {
      await result.current.request();
    });
    expect(result.current.status).toBe('error');
  });

  it('falls back to less precise addresses, then to the online lookup', async () => {
    geocode.mockResolvedValueOnce([]);
    const { result } = renderHook(useCurrentLocation);
    await act(async () => {
      await result.current.setFromAddress(address);
    });
    expect(geocode).toHaveBeenCalledTimes(2);

    geocode.mockRejectedValueOnce(new Error('no geocoder'));
    jest.spyOn(global, 'fetch').mockRejectedValue(new Error('offline'));
    await act(async () => {
      await expect(result.current.setFromAddress(address)).resolves.toBeNull();
    });
    expect(result.current.status).toBe('error');
  });
});

describe('useDebouncedValue', () => {
  it('waits for the value to settle', () => {
    jest.useFakeTimers();
    const { result, rerender } = renderHook(({ v }: { v: string }) => useDebouncedValue(v, 100), {
      initialProps: { v: 'a' },
    });
    rerender({ v: 'b' });
    expect(result.current).toBe('a');
    act(() => jest.advanceTimersByTime(100));
    expect(result.current).toBe('b');
    jest.useRealTimers();
  });
});

describe('useNetworkStatus', () => {
  // BUG-015
  it('says once, in the app language, that the connection dropped and returned', async () => {
    await i18n.changeLanguage('mr');
    const show = jest.spyOn(Toast, 'show').mockImplementation(() => undefined);
    renderHook(useNetworkStatus);
    const listener = jest.mocked(NetInfo.addEventListener).mock.lastCall?.[0];
    const emit = (isConnected: boolean | null) =>
      listener?.({ isConnected, isInternetReachable: isConnected } as Parameters<
        NonNullable<typeof listener>
      >[0]);
    emit(null);
    expect(show).not.toHaveBeenCalled();
    emit(false);
    emit(false);
    expect(show).toHaveBeenCalledTimes(1);
    expect(show.mock.lastCall?.[0].text1).toContain('ऑफलाइन');
    emit(true);
    expect(show).toHaveBeenCalledTimes(2);
    await i18n.changeLanguage('en');
  });
});
