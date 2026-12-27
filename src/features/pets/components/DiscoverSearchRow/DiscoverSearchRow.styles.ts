import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  row: {
    flexDirection: 'row' as const,
    alignItems: 'stretch' as const,
    gap: hs(8),
  },
  search: {
    flex: 1,
  },
  button: {
    width: hs(42),
    height: vs(42),
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: hs(12),
    borderWidth: 1,
    borderColor: theme.colors.border.subtle,
    backgroundColor: theme.colors.background.surface,
  },
  badge: {
    position: 'absolute' as const,
    top: -hs(4),
    right: -hs(4),
    width: hs(16),
    height: hs(16),
    borderRadius: hs(8),
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.colors.brand.primary,
  },
  count: {
    fontFamily: theme.fonts.bold,
    fontSize: rf(9),
    lineHeight: rf(12),
    color: theme.colors.text.inverse,
  },
}));
