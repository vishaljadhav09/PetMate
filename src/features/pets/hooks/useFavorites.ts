import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/providers/auth/authStore';
import { addFavorite, fetchFavoritePetIds, removeFavorite } from '../services/favoritesService';
import { PETS_KEYS } from './usePets';

export const FAVORITES_KEYS = {
  all: ['favorites'] as const,
  mine: (userId: string | undefined) => [...FAVORITES_KEYS.all, userId] as const,
};

export function useFavoritePetIds() {
  const userId = useAuthStore((s) => s.user?.id);
  return useQuery({
    queryKey: FAVORITES_KEYS.mine(userId),
    queryFn: fetchFavoritePetIds,
    enabled: !!userId,
  });
}

/** Adds or removes a favorite, updating the cached list immediately. */
export function useToggleFavorite() {
  const queryClient = useQueryClient();
  const key = FAVORITES_KEYS.mine(useAuthStore((s) => s.user?.id));
  return useMutation({
    meta: { toastError: true },
    mutationFn: ({ petId, isFavorite }: { petId: string; isFavorite: boolean }) =>
      isFavorite ? removeFavorite(petId) : addFavorite(petId),
    onMutate: async ({ petId, isFavorite }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<string[]>(key);
      queryClient.setQueryData<string[]>(key, (old = []) =>
        isFavorite ? old.filter((id) => id !== petId) : [petId, ...old]
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: key });
      // The server applies Discover's "Saved" filter, so those results are out of date.
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) =>
          queryKey[0] === PETS_KEYS.all[0] &&
          queryKey[1] === 'nearby' &&
          (queryKey as ReturnType<typeof PETS_KEYS.nearby>)[2]?.savedOnly === true,
      });
    },
  });
}
