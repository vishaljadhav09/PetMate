import type { Session, User } from '@supabase/supabase-js';
import { useEffect } from 'react';
import { create } from 'zustand';
import { supabase } from '@/integrations/supabase';

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setSession: (session: Session | null) => void;
  setLoading: (isLoading: boolean) => void;
  clearSession: () => void;
  initialize: () => Promise<void>;
  cleanup: () => void;
}

let unsubscribe: (() => void) | null = null;

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  session: null,
  isLoading: true,
  isAuthenticated: false,

  setSession: (session) =>
    set({ session, user: session?.user ?? null, isAuthenticated: !!session }),

  setLoading: (isLoading) => set({ isLoading }),

  clearSession: () => set({ user: null, session: null, isAuthenticated: false }),

  initialize: async () => {
    if (!supabase) {
      set({ isLoading: false });
      return;
    }

    // A failed read must not leave the app on the loading state: treat it as signed out.
    const session = await supabase.auth
      .getSession()
      .then(({ data }) => data.session)
      .catch(() => null);
    set({
      session,
      user: session?.user ?? null,
      isAuthenticated: !!session,
      isLoading: false,
    });

    unsubscribe?.();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      set({ session: next, user: next?.user ?? null, isAuthenticated: !!next });
    });
    unsubscribe = () => listener.subscription.unsubscribe();
  },

  cleanup: () => {
    unsubscribe?.();
    unsubscribe = null;
  },
}));

export function useAuthInit() {
  const initialize = useAuthStore((s) => s.initialize);
  const cleanup = useAuthStore((s) => s.cleanup);

  useEffect(() => {
    initialize();
    return () => cleanup();
  }, [initialize, cleanup]);
}
