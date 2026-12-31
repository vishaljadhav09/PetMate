import type { User } from '@supabase/supabase-js';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, renderHook } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import { useAuthStore } from '@/providers/auth/authStore';
import { ME } from './factories';
import '@/i18n/config';

export function makeUser(id: string): User {
  return {
    id,
    email: `${id}@example.com`,
    app_metadata: {},
    user_metadata: {},
    aud: 'authenticated',
    created_at: '2026-01-01T00:00:00Z',
  };
}

export function signInAs(id: string | null = ME) {
  useAuthStore.setState({
    user: id ? makeUser(id) : null,
    isLoading: false,
    isAuthenticated: !!id,
  });
}

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity, staleTime: Infinity },
      mutations: { retry: false, gcTime: Infinity },
    },
  });
}

export function makeWrapper(client: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

export function renderWithProviders(ui: ReactElement, client = makeQueryClient()) {
  return { client, ...render(ui, { wrapper: makeWrapper(client) }) };
}

export function renderHookWithProviders<T>(hook: () => T, client = makeQueryClient()) {
  return { client, ...renderHook(hook, { wrapper: makeWrapper(client) }) };
}
