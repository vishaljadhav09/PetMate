import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/providers/auth/authStore';
import { fetchMyProfile, setMatchAlerts, updateMyProfile } from '../services/profileService';
import type { MyProfile, UpdateProfileData } from '../types';

export const PROFILE_KEYS = {
  me: (userId: string) => ['profile', userId] as const,
};

export function useMyProfile() {
  const userId = useAuthStore((s) => s.user?.id);
  return useQuery({
    queryKey: PROFILE_KEYS.me(userId ?? ''),
    queryFn: () => fetchMyProfile(userId as string),
    enabled: !!userId,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);
  return useMutation({
    mutationFn: (data: UpdateProfileData) => updateMyProfile(userId as string, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_KEYS.me(userId ?? '') });
    },
  });
}

/** Flips the switch at once and puts it back if saving fails. */
export function useSetMatchAlerts() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);
  const key = PROFILE_KEYS.me(userId ?? '');
  return useMutation({
    meta: { toastError: true },
    mutationFn: (enabled: boolean) => setMatchAlerts(userId as string, enabled),
    onMutate: async (enabled) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<MyProfile>(key);
      if (previous) {
        queryClient.setQueryData<MyProfile>(key, { ...previous, matchAlerts: enabled });
      }
      return { previous };
    },
    onError: (_error, _enabled, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: key });
    },
  });
}
