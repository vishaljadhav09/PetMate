import { StyleSheet, type UnistylesVariants } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  content: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(6),
    paddingRight: hs(8),
    // Room inside the scroll view for the pills' extended touch area.
    paddingVertical: vs(5),
  },
  // Pulls that room back so the row keeps its visual spacing.
  scroll: {
    marginVertical: -vs(5),
  },
  pill: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(5),
    height: vs(34),
    paddingHorizontal: hs(12),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.colors.border.subtle,
    backgroundColor: theme.colors.background.surface,
    variants: {
      tone: {
        static: {
          borderColor: theme.colors.background.chip,
          backgroundColor: theme.colors.background.chip,
        },
        off: {},
        on: {
          borderColor: theme.colors.brand.primary,
          backgroundColor: theme.colors.brand.primary,
        },
      },
    },
  },
  label: {
    fontFamily: theme.fonts.medium,
    fontSize: rf(12),
    lineHeight: rf(16),
    color: theme.colors.text.secondary,
    variants: {
      tone: {
        static: { fontFamily: theme.fonts.semiBold, color: theme.colors.text.primary },
        off: {},
        on: { color: theme.colors.text.inverse },
      },
    },
  },
}));

export type QuickFilterBarVariants = UnistylesVariants<typeof styles>;
