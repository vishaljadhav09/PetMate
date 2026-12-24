import { StyleSheet } from 'react-native-unistyles';

export const styles = StyleSheet.create(() => ({
  row: {
    flexDirection: 'row' as const,
  },
  stat: {
    flex: 1,
    alignItems: 'center' as const,
  },
}));
