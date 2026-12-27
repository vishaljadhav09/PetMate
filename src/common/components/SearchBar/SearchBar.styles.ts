import { StyleSheet, type UnistylesVariants } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

// A quiet filled field with a leading search icon: chip-colored, no hairline until focused.
export const styles = StyleSheet.create((theme) => ({
  container: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor: theme.colors.background.surfaceAlt,
    borderRadius: hs(12),
    borderWidth: 1,
    borderColor: theme.colors.background.surfaceAlt,
    gap: hs(8),
    minHeight: vs(42),
    variants: {
      size: {
        sm: {
          paddingHorizontal: hs(10),
        },
        md: {
          paddingHorizontal: hs(12),
        },
        lg: {
          paddingHorizontal: hs(16),
        },
      },
      focused: {
        true: {
          borderColor: theme.colors.border.focus,
        },
      },
    },
  },
  input: {
    flex: 1,
    color: theme.colors.text.primary,
    fontFamily: theme.fonts.regular,
    variants: {
      size: {
        sm: {
          paddingVertical: vs(8),
          fontSize: rf(13),
        },
        md: {
          paddingVertical: vs(8),
          fontSize: rf(13.5),
        },
        lg: {
          paddingVertical: vs(14),
          fontSize: rf(15.5),
        },
      },
    },
  },
}));

export type SearchBarStyleVariants = UnistylesVariants<typeof styles>;
