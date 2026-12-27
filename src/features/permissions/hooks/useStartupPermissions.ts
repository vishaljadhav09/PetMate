import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useEffect } from 'react';
import {
  registerPushToken,
  requestPushPermission,
} from '@/features/notifications/services/pushService';
import { useAuthStore } from '@/providers/auth/authStore';
import { usePermissionsStore } from '../stores/permissionsStore';

/**
 * Asks for every permission the app uses, only once someone is signed in. The prompts run one
 * after another because Android drops a request made while another dialog is open.
 */
export function useStartupPermissions() {
  const userId = useAuthStore((s) => s.user?.id);
  const setAsked = usePermissionsStore((s) => s.setAsked);

  useEffect(() => {
    if (!userId) {
      setAsked(null);
      return;
    }

    const askAll = async () => {
      // A failing prompt must not stop the ones after it.
      await requestPushPermission().catch(() => undefined);
      await Location.requestForegroundPermissionsAsync().catch(() => undefined);
      await ImagePicker.requestMediaLibraryPermissionsAsync().catch(() => undefined);
      setAsked(userId);
      await registerPushToken(userId).catch(() => undefined);
    };
    askAll();
  }, [userId, setAsked]);
}
