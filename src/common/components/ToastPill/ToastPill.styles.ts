import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  pill: {
    maxWidth: '90%',
    paddingHorizontal: hs(16),
    paddingVertical: vs(10),
    borderRadius: 999,
    backgroundColor: theme.colors.text.primary,
  },
  text: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.text.inverse,
    textAlign: 'center' as const,
  },
}));
