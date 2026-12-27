import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  row: (divider: boolean) => ({
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(12),
    paddingHorizontal: hs(16),
    paddingVertical: vs(12),
    minHeight: vs(56),
    borderTopWidth: divider ? 1 : 0,
    borderTopColor: theme.colors.border.subtle,
  }),
  text: {
    flex: 1,
  },
  title: {
    fontFamily: theme.fonts.medium,
    fontSize: rf(13.5),
    color: theme.colors.text.primary,
  },
  subtitle: {
    marginTop: vs(1),
    fontSize: rf(12),
    color: theme.colors.text.subtle,
  },
  status: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.brand.primary,
  },
}));
