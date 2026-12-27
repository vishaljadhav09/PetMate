import { StyleSheet, type UnistylesVariants } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  container: {
    alignItems: 'center' as const,
    padding: hs(28),
    borderRadius: hs(16),
    borderWidth: 1,
    borderColor: theme.colors.border.subtle,
    backgroundColor: theme.colors.background.surface,
    variants: {
      size: {
        sm: { padding: hs(20) },
        md: {},
        lg: { paddingVertical: vs(40) },
      },
    },
  },
  glyph: {
    fontSize: rf(34),
    marginBottom: vs(10),
  },
  iconContainer: {
    marginBottom: vs(10),
  },
  title: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(14),
    color: theme.colors.text.primary,
    textAlign: 'center' as const,
  },
  message: {
    marginTop: vs(4),
    fontSize: rf(12),
    lineHeight: rf(18),
    color: theme.colors.text.subtle,
    textAlign: 'center' as const,
  },
  action: {
    marginTop: vs(12),
  },
}));

export type EmptyStateStyleVariants = UnistylesVariants<typeof styles>;
