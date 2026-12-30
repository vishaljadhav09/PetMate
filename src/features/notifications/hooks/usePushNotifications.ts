import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { configureNotificationHandler } from '../services/pushService';

configureNotificationHandler();

/**
 * Opens the Requests tab when a notification is tapped (including the tap that launched the app).
 * The permission prompt and token registration happen in `useStartupPermissions`.
 */
export function usePushNotifications() {
  const router = useRouter();
  useEffect(() => {
    // Notification taps are not available on web.
    if (Platform.OS === 'web') return;

    const openRequests = () => router.push('/requests');

    const subscription = Notifications.addNotificationResponseReceivedListener(openRequests);

    // App was closed and opened by tapping a notification.
    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) openRequests();
    });

    return () => subscription.remove();
  }, [router]);
}
