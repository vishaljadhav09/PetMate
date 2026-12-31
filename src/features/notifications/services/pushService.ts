import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { env } from '@/config/env';
import i18n from '@/i18n/config';
import type { AppLanguage } from '@/i18n/language';
import { supabase } from '@/integrations/supabase';

const ANDROID_CHANNEL_ID = 'default';

/** Show alerts while the app is open too, not only in the background. */
export function configureNotificationHandler() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

function getProjectId(): string | undefined {
  const fromConfig = (Constants.expoConfig?.extra?.eas as { projectId?: string } | undefined)
    ?.projectId;
  return env.easProjectId || fromConfig;
}

/** Shows the notification prompt if needed. Returns whether pushes are allowed. */
export async function requestPushPermission(): Promise<boolean> {
  // `Device.isDevice` is true in a browser, and web push is not set up.
  if (Platform.OS === 'web' || !Device.isDevice) return false;

  // Android 13+ only shows the prompt once a channel exists.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Kinly',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const { status } = await Notifications.getPermissionsAsync();
  if (status === 'granted') return true;
  return (await Notifications.requestPermissionsAsync()).status === 'granted';
}

/**
 * Asks for permission, reads this device's Expo push token and saves it on the user's private
 * profile so the `send-push` function can reach them. Returns the token, or `null` when push
 * is unavailable (simulator, permission denied, missing project id).
 */
export async function registerPushToken(userId: string): Promise<string | null> {
  if (!supabase || !(await requestPushPermission())) return null;

  const projectId = getProjectId();
  if (!projectId) return null;

  const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
  const { error } = await supabase
    .from('profile_private')
    .update({ push_token: token, language: i18n.language })
    .eq('id', userId);
  if (error) throw error;
  return token;
}

/** Sends later pushes in this language. `registerPushToken` saves it again at every start. */
export async function savePushLanguage(userId: string, language: AppLanguage): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('profile_private').update({ language }).eq('id', userId);
  if (error) throw error;
}

/** Stops pushes to this account on this device. Call before signing out. */
export async function clearPushToken(userId: string): Promise<void> {
  if (!supabase) return;
  await supabase.from('profile_private').update({ push_token: null }).eq('id', userId);
}
