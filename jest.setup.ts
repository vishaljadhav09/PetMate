/* eslint-disable @typescript-eslint/no-require-imports */
import { jest } from '@jest/globals';

// Tests must never reach a real backend, whatever the developer's shell or .env contains.
process.env.EXPO_PUBLIC_SUPABASE_URL = '';
process.env.EXPO_PUBLIC_SUPABASE_PUBLISHED_KEY = '';

// Working in-memory MMKV: one store per id, so persistence can be tested.
jest.mock('react-native-mmkv', () => {
  const stores = new Map<string, Map<string, unknown>>();
  const createMMKV = ({ id = 'default' }: { id?: string } = {}) => {
    const data = stores.get(id) ?? new Map<string, unknown>();
    stores.set(id, data);
    const read = (key: string, type: string) => {
      const value = data.get(key);
      return typeof value === type ? value : undefined;
    };
    return {
      set: (key: string, value: unknown) => void data.set(key, value),
      getString: (key: string) => read(key, 'string'),
      getNumber: (key: string) => read(key, 'number'),
      getBoolean: (key: string) => read(key, 'boolean'),
      contains: (key: string) => data.has(key),
      remove: (key: string) => data.delete(key),
      clearAll: () => data.clear(),
      getAllKeys: () => [...data.keys()],
    };
  };
  return { createMMKV, MMKV: jest.fn() };
});

jest.mock('react-native-unistyles', () => require('./src/test-utils/unistylesMock'));
require('react-native-gesture-handler/jestSetup');
jest.mock('react-native-safe-area-context', () => {
  const mock = jest.requireActual<{ default: object }>('react-native-safe-area-context/jest/mock');
  return mock.default;
});
jest.mock('@react-native-community/netinfo', () =>
  jest.requireActual('@react-native-community/netinfo/jest/netinfo-mock.js')
);
jest.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: {
    configure: jest.fn(),
    hasPlayServices: jest.fn(async () => true),
    signIn: jest.fn(),
    signOut: jest.fn(async () => null),
  },
  isSuccessResponse: (response: { type: string }) => response.type === 'success',
}));
jest.mock('expo-notifications', () => ({
  AndroidImportance: { DEFAULT: 3 },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(async () => null),
  getPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  getExpoPushTokenAsync: jest.fn(async () => ({ data: 'ExponentPushToken[test]' })),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  getLastNotificationResponseAsync: jest.fn(async () => null),
}));
jest.mock('expo-device', () => ({ isDevice: true }));
jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(async () => ({ granted: true })),
  getForegroundPermissionsAsync: jest.fn(async () => ({ granted: true })),
  getCurrentPositionAsync: jest.fn(async () => ({ coords: { latitude: 18.52, longitude: 73.85 } })),
  geocodeAsync: jest.fn(async () => [{ latitude: 18.52, longitude: 73.85 }]),
}));
jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(async () => ({ granted: true })),
  launchImageLibraryAsync: jest.fn(async () => ({ canceled: true })),
}));
jest.mock('expo-image-manipulator', () => ({
  SaveFormat: { JPEG: 'jpeg' },
  ImageManipulator: {
    manipulate: jest.fn((uri: string) => ({
      resize: () => ({
        renderAsync: async () => ({
          saveAsync: async () => ({ uri: `${uri}-small`, base64: 'aGk=' }),
        }),
      }),
    })),
  },
}));
jest.mock('expo-font', () => ({
  useFonts: () => [true, null],
  isLoaded: () => true,
  loadAsync: jest.fn(),
}));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

// Mock react-native-reanimated
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));

// Mock expo-router
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  }),
  useSegments: () => [],
  useLocalSearchParams: () => ({}),
  Link: ({ children }: { children: React.ReactNode }) => children,
  Stack: { Screen: () => null },
  Tabs: { Screen: () => null },
}));

// Mock expo-constants
jest.mock('expo-constants', () => ({
  expoConfig: { extra: {} },
}));

// The first render of a screen compiles it, which can take longer than the 1 s default.
require('@testing-library/react-native').configure({ asyncUtilTimeout: 5000 });
jest.setTimeout(20000);

// Silence noisy warnings in test output
const originalWarn = console.warn;
jest.spyOn(console, 'warn').mockImplementation((...args: unknown[]) => {
  const message = typeof args[0] === 'string' ? args[0] : '';
  if (message.includes('Animated') || message.includes('NativeModule')) return;
  if (message.startsWith('[Supabase] Missing')) return;
  originalWarn(...args);
});

// Register the themes with the Unistyles mock (light is first, so tests see the light theme).
require('./src/theme/unistyles');
