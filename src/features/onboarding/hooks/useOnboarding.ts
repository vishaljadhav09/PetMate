import { useCallback, useEffect, useState } from 'react';
import { useMyPets } from '@/features/pets/hooks/usePets';
import { useMyProfile } from '@/features/profile/hooks/useProfile';
import { useAuthStore } from '@/providers/auth/authStore';
import { getItem, setItem, STORAGE_KEYS } from '@/utils/storage';

export type OnboardingStep = 'loading' | 'profile' | 'pet' | 'done';

const KEY = STORAGE_KEYS.preferences.onboardingCompleted;

function completedUserIds(): string[] {
  return getItem<string[]>(KEY).data ?? [];
}

/**
 * Decides what a signed-in user still has to set up: their profile first, then a pet. Finishing is
 * remembered per account, so deleting the last pet later doesn't bring the steps back.
 */
export function useOnboarding() {
  const userId = useAuthStore((s) => s.user?.id);
  const isAuthLoading = useAuthStore((s) => s.isLoading);
  const profile = useMyProfile();
  const pets = useMyPets();
  const [completed, setCompleted] = useState(completedUserIds);
  // Holds the pet step open while its form saves: the pet appears in the list before the form ends.
  const [petStepUserId, setPetStepUserId] = useState<string>();
  // Set once the first load ended, well or badly. Without it, a screen that retries a failed query
  // would bring the loading state back, unmount itself, and repeat that forever.
  const [settledUserId, setSettledUserId] = useState<string>();

  const finish = useCallback(() => {
    if (!userId) return;
    const ids = [...new Set([...completedUserIds(), userId])];
    setItem(KEY, ids);
    setCompleted(ids);
  }, [userId]);

  const isComplete = !userId || completed.includes(userId);
  let step: OnboardingStep = 'done';
  // Only true when the data says so: a failed or offline load must not lock anyone out.
  let isSetUp = false;

  if (isAuthLoading) {
    // Nobody is known yet. Calling this done would open the app empty, then throw it away again.
    step = 'loading';
  } else if (!isComplete) {
    if (petStepUserId === userId) {
      step = 'pet';
    } else if (profile.data && (!profile.data.name.trim() || !profile.data.city.trim())) {
      step = 'profile';
    } else if (profile.data && pets.data) {
      if (pets.data.length > 0) isSetUp = true;
      else if (!pets.isFetching) step = 'pet';
      else if (settledUserId !== userId) step = 'loading';
    } else {
      const waiting = [profile, pets].some(
        (query) => query.isPending && !query.isError && query.fetchStatus !== 'paused'
      );
      if (waiting && settledUserId !== userId) step = 'loading';
    }
  }

  if (userId && step !== 'loading' && settledUserId !== userId) setSettledUserId(userId);

  // Adjusting state while rendering, so the latch is set before the list can change.
  if (step === 'pet' && petStepUserId !== userId) setPetStepUserId(userId);

  useEffect(() => {
    if (isSetUp) finish();
  }, [isSetUp, finish]);

  return { step, finish };
}
