import { View } from 'react-native';
import type { ToastConfig, ToastConfigParams } from 'react-native-toast-message';
import { Text } from '@/common/components/Text';
import { styles } from './ToastPill.styles';

function ToastPill({ text1, text2 }: ToastConfigParams<unknown>) {
  return (
    <View style={styles.pill} accessibilityRole="alert">
      {!!text1 && <Text style={styles.text}>{text1}</Text>}
      {!!text2 && <Text style={styles.text}>{text2}</Text>}
    </View>
  );
}

/** Every toast type uses the design's dark pill. */
export const toastConfig: ToastConfig = {
  success: (params) => <ToastPill {...params} />,
  error: (params) => <ToastPill {...params} />,
  info: (params) => <ToastPill {...params} />,
};
