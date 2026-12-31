import { QueryClient, QueryCache, MutationCache } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { useCallback, useEffect, useState } from 'react';
import i18n from '@/i18n/config';
import { useAuthStore } from '@/providers/auth/authStore';
import { friendlyError, isPermanentError } from '@/utils/friendlyError';
import { toast } from '@/utils/toast';
import { mmkvPersister } from './mmkvPersister';

/** Change when a cached shape changes, so rows saved by an older build are thrown away. */
const CACHE_VERSION = 'private-documents';

const MAX_QUERY_RETRIES = 2;

interface QueryProviderProps {
  children: React.ReactNode;
}

function showError(error: Error) {
  const translate = (key: never) => i18n.t(key);
  toast.error(friendlyError(error, translate), { title: i18n.t('errors.title') });
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 60 * 24,
        retry: (failureCount, error) =>
          failureCount < MAX_QUERY_RETRIES && !isPermanentError(error),
        refetchOnWindowFocus: false,
      },
      mutations: {
        // A write whose answer got lost may have succeeded: repeating it could add a second pet.
        retry: false,
      },
    },
    queryCache: new QueryCache({
      // Screens that show their own error set `meta.silent`.
      onError: (error, query) => {
        if (!query.meta?.silent) showError(error);
      },
    }),
    mutationCache: new MutationCache({
      // Forms report their own errors. Fire-and-forget mutations opt in with `meta.toastError`.
      onError: (error, _variables, _context, mutation) => {
        if (mutation.meta?.toastError) showError(error);
      },
    }),
  });
}

export function QueryProvider({ children }: QueryProviderProps) {
  const [queryClient] = useState(createQueryClient);

  const forgetEverything = useCallback(() => {
    queryClient.clear();
    mmkvPersister.removeClient();
  }, [queryClient]);

  // Cached data belongs to one account: drop it when that account signs out or changes.
  useEffect(
    () =>
      useAuthStore.subscribe((state, previous) => {
        const previousId = previous.user?.id;
        if (previousId && previousId !== state.user?.id) forgetEverything();
      }),
    [forgetEverything]
  );

  // The session may have expired while the app was closed, leaving a saved cache with no owner.
  const handleRestored = useCallback(() => {
    const { isLoading, user } = useAuthStore.getState();
    if (!isLoading && !user) forgetEverything();
  }, [forgetEverything]);

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister: mmkvPersister, buster: CACHE_VERSION }}
      onSuccess={handleRestored}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
