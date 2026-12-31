import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { supabase } from '@/integrations/supabase';
import { useAuthStore } from '@/providers/auth/authStore';
import { signInAs } from '@/test-utils/render';
import { deleteMyAccount, signInWithGoogle, signOut } from '../authService';

jest.mock('@/integrations/supabase', () => ({
  clearStoredSession: jest.fn(),
  supabase: {
    auth: { signOut: jest.fn(), signInWithIdToken: jest.fn() },
    functions: { invoke: jest.fn() },
    from: jest.fn(() => ({ update: () => ({ eq: async () => ({ error: null }) }) })),
  },
}));

const google = jest.mocked(GoogleSignin);
const auth = jest.mocked(supabase.auth);
const functions = jest.mocked(supabase.functions);
type SignOutResult = Awaited<ReturnType<typeof supabase.auth.signOut>>;
type GoogleResult = Awaited<ReturnType<typeof GoogleSignin.signIn>>;
type TokenResult = Awaited<ReturnType<typeof supabase.auth.signInWithIdToken>>;

const googleSuccess = (idToken: string | null) =>
  ({ type: 'success', data: { idToken } }) as unknown as GoogleResult;

describe('authService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    auth.signOut.mockResolvedValue({ error: null });
    auth.signInWithIdToken.mockResolvedValue({ error: null } as unknown as TokenResult);
    signInAs('user-me');
  });

  it('exchanges the Google token for a session', async () => {
    google.signIn.mockResolvedValue(googleSuccess('token'));
    await expect(signInWithGoogle()).resolves.toBe(true);
    expect(auth.signInWithIdToken).toHaveBeenCalledWith({ provider: 'google', token: 'token' });
  });

  it('returns false when the Google dialog is dismissed', async () => {
    google.signIn.mockResolvedValue({ type: 'cancelled', data: null });
    await expect(signInWithGoogle()).resolves.toBe(false);
    expect(auth.signInWithIdToken).not.toHaveBeenCalled();
  });

  it('fails when Google sends no token or Supabase rejects it', async () => {
    google.signIn.mockResolvedValue(googleSuccess(null));
    await expect(signInWithGoogle()).rejects.toThrow('ID token');

    google.signIn.mockResolvedValue(googleSuccess('token'));
    const error = new Error('bad token');
    auth.signInWithIdToken.mockResolvedValue({ error } as unknown as TokenResult);
    await expect(signInWithGoogle()).rejects.toBe(error);
  });

  // BUG-002
  it('signs out on this device even when the server cannot be reached', async () => {
    const offline = { error: new Error('Network request failed') } as unknown as SignOutResult;
    auth.signOut.mockResolvedValue(offline);
    await signOut();
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('keeps the user signed in when deleting the account fails', async () => {
    const error = new Error('failed');
    functions.invoke.mockResolvedValue({ data: null, error });
    await expect(deleteMyAccount()).rejects.toBe(error);
    expect(auth.signOut).not.toHaveBeenCalled();
    expect(useAuthStore.getState().user).not.toBeNull();
  });

  it('signs out after the account was deleted', async () => {
    functions.invoke.mockResolvedValue({ data: { deleted: true }, error: null });
    await deleteMyAccount();
    expect(functions.invoke).toHaveBeenCalledWith('delete-account');
    expect(useAuthStore.getState().user).toBeNull();
  });
});
