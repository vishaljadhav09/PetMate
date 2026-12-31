import NetInfo from '@react-native-community/netinfo';
import { useEffect, useRef } from 'react';
import Toast from 'react-native-toast-message';
import i18n from '@/i18n/config';

/** Tells the user when the connection drops and when it is back. Call once, in the root layout. */
export function useNetworkStatus() {
  const wasOffline = useRef(false);

  useEffect(
    () =>
      NetInfo.addEventListener((state) => {
        // `null` means "not known yet", which is not the same as offline.
        const isOffline = state.isConnected === false || state.isInternetReachable === false;
        if (isOffline === wasOffline.current) return;
        wasOffline.current = isOffline;
        Toast.show({
          type: isOffline ? 'error' : 'success',
          text1: i18n.t(isOffline ? 'errors.offline' : 'errors.backOnline'),
        });
      }),
    []
  );
}
