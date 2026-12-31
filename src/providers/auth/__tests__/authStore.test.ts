import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase';
import { useAuthStore } from '../authStore';

const mockUnsubscribe = jest.fn();
jest.mock('@/integrations/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn(),
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: mockUnsubscribe } },
      })),
    },
  },
}));

const getSession = jest.mocked(supabase.auth.getSession);
type SessionResult = Awaited<ReturnType<typeof supabase.auth.getSession>>;
const session = { user: { id: 'me' } } as Session;
const answer = (value: Session | null) =>
  ({ data: { session: value }, error: null }) as SessionResult;

describe('authStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, session: null, isLoading: true, isAuthenticated: false });
  });

  it('restores a saved session', async () => {
    getSession.mockResolvedValue(answer(session));
    await useAuthStore.getState().initialize();
    expect(useAuthStore.getState()).toMatchObject({ isLoading: false, isAuthenticated: true });
  });

  // BUG-021
  it('goes to sign in instead of hanging when the saved session cannot be read', async () => {
    getSession.mockRejectedValue(new Error('storage broken'));
    await useAuthStore.getState().initialize();
    expect(useAuthStore.getState()).toMatchObject({ isLoading: false, isAuthenticated: false });
  });

  it('follows later sign-ins and sign-outs, and stops when cleaned up', async () => {
    getSession.mockResolvedValue(answer(null));
    await useAuthStore.getState().initialize();
    const listener = jest.mocked(supabase.auth.onAuthStateChange).mock.lastCall?.[0];
    listener?.('SIGNED_IN', session);
    expect(useAuthStore.getState().user?.id).toBe('me');
    listener?.('SIGNED_OUT', null);
    expect(useAuthStore.getState().user).toBeNull();
    useAuthStore.getState().cleanup();
    expect(mockUnsubscribe).toHaveBeenCalled();
  });
});
