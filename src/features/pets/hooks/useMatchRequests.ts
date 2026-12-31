import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/providers/auth/authStore';
import {
  cancelMatchRequest,
  completeMatchRequest,
  createMatchRequest,
  fetchMatchContact,
  fetchMatchRequests,
  respondToMatchRequest,
} from '../services/matchRequestsService';
import type { CreateMatchRequestData } from '../services/matchRequestsService';
import type { MatchRequest, MatchRequestStatus } from '../types';

export const MATCH_REQUESTS_KEYS = {
  all: ['matchRequests'] as const,
  list: (userId: string | undefined) => [...MATCH_REQUESTS_KEYS.all, 'list', userId] as const,
  contact: (userId: string | undefined, id: string) =>
    [...MATCH_REQUESTS_KEYS.all, 'contact', userId, id] as const,
};

export function useMatchRequests() {
  const userId = useAuthStore((s) => s.user?.id);
  return useQuery({
    queryKey: MATCH_REQUESTS_KEYS.list(userId),
    queryFn: fetchMatchRequests,
    enabled: !!userId,
  });
}

/** Requests sent to me that I have not answered yet; drives the Requests tab badge. */
export function useNewInboxCount() {
  const userId = useAuthStore((s) => s.user?.id);
  const { data } = useMatchRequests();
  return (data ?? []).filter((r) => r.recipientOwnerId === userId && r.status === 'new').length;
}

/** Only call for accepted or completed requests: the server refuses earlier. */
export function useMatchContact(requestId: string, enabled: boolean) {
  const userId = useAuthStore((s) => s.user?.id);
  return useQuery({
    queryKey: MATCH_REQUESTS_KEYS.contact(userId, requestId),
    queryFn: () => fetchMatchContact(requestId),
    enabled: enabled && !!userId,
  });
}

export function useCancelMatchRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cancelMatchRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MATCH_REQUESTS_KEYS.all });
    },
  });
}

export function useCreateMatchRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateMatchRequestData) => createMatchRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MATCH_REQUESTS_KEYS.all });
    },
  });
}

export function useRespondToMatchRequest() {
  const queryClient = useQueryClient();
  const listKey = MATCH_REQUESTS_KEYS.list(useAuthStore((s) => s.user?.id));
  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: Extract<MatchRequestStatus, 'accepted' | 'declined'>;
    }) => respondToMatchRequest(id, status),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: listKey });
      const previous = queryClient.getQueryData<MatchRequest[]>(listKey);
      queryClient.setQueryData<MatchRequest[]>(listKey, (old) =>
        old?.map((request) => (request.id === id ? { ...request, status } : request))
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(listKey, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: MATCH_REQUESTS_KEYS.all });
    },
  });
}

export function useCompleteMatchRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => completeMatchRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MATCH_REQUESTS_KEYS.all });
    },
  });
}
