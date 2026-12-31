import { useRouter } from 'expo-router';
import { useCallback } from 'react';

/** Goes back, or to Discover when the screen was opened from a link and nothing is behind it. */
export function useGoBack() {
  const router = useRouter();
  return useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/(main)/(tabs)');
  }, [router]);
}
