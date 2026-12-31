import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import * as Notifications from 'expo-notifications';
import * as supabaseModule from '@/integrations/supabase';
import { argsOf } from '@/test-utils/fakeSupabase';
import type * as FakeSupabase from '@/test-utils/fakeSupabase';
import {
  clearPushToken,
  registerPushToken,
  requestPushPermission,
  savePushLanguage,
} from '../pushService';

jest.mock('@/integrations/supabase', () => {
  const { createFakeSupabase: create } = jest.requireActual<typeof FakeSupabase>(
    '@/test-utils/fakeSupabase'
  );
  const fake = create();
  return { supabase: fake.client, fake };
});
jest.mock('expo-constants', () => ({ expoConfig: { extra: { eas: { projectId: 'project' } } } }));

const { fake } = supabaseModule as unknown as {
  fake: ReturnType<typeof FakeSupabase.createFakeSupabase>;
};
type Permission = Awaited<ReturnType<typeof Notifications.getPermissionsAsync>>;
const denied = { status: 'denied' } as Permission;

describe('pushService', () => {
  beforeEach(() => fake.reset());

  it('saves the device token on the private profile', async () => {
    await expect(registerPushToken('me')).resolves.toBe('ExponentPushToken[test]');
    expect(fake.calls[0].target).toBe('profile_private');
    expect(argsOf(fake.calls[0], 'update')).toEqual([
      { push_token: 'ExponentPushToken[test]', language: 'en' },
    ]);
  });

  it('saves nothing when notifications are refused', async () => {
    jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce(denied);
    jest.mocked(Notifications.requestPermissionsAsync).mockResolvedValueOnce(denied);
    await expect(registerPushToken('me')).resolves.toBeNull();
    expect(fake.calls).toHaveLength(0);
  });

  it('prompts only when permission is still missing', async () => {
    jest.mocked(Notifications.requestPermissionsAsync).mockClear();
    await expect(requestPushPermission()).resolves.toBe(true);
    expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
  });

  // BUG-052
  it('saves a new language', async () => {
    await savePushLanguage('me', 'mr');
    expect(argsOf(fake.calls[0], 'update')).toEqual([{ language: 'mr' }]);
  });

  it('removes the token on sign out', async () => {
    await clearPushToken('me');
    expect(argsOf(fake.calls[0], 'update')).toEqual([{ push_token: null }]);
  });
});
