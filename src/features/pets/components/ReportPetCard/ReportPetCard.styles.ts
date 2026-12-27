import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  card: {
    gap: vs(10),
    padding: hs(14),
    borderRadius: hs(16),
    borderWidth: 1,
    borderColor: theme.colors.border.danger,
    backgroundColor: theme.colors.background.surface,
  },
  head: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
  },
  title: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(14),
    color: theme.colors.state.error,
  },
  cancel: {
    fontSize: rf(12),
    color: theme.colors.text.subtle,
  },
  submit: {
    minHeight: vs(40),
    backgroundColor: theme.colors.state.error,
  },
}));
