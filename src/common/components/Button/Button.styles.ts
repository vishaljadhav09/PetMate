import { StyleSheet, type UnistylesVariants } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

// Sizes, radii and colors follow the prototype's .btn / .btn-small rules.
export const styles = StyleSheet.create((theme) => ({
  container: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: hs(6),
    variants: {
      variant: {
        primary: {
          backgroundColor: theme.colors.brand.primary,
        },
        accept: {
          backgroundColor: theme.colors.brand.primary,
        },
        decline: {
          backgroundColor: theme.colors.state.errorBg,
        },
        // Prototype's .btn-ghost: a white button with a hairline border.
        // Quiet filled button for dismissive actions such as Decline.
        neutral: {
          backgroundColor: theme.colors.state.declineBg,
        },
        secondary: {
          backgroundColor: theme.colors.background.surface,
          borderWidth: 1,
          borderColor: theme.colors.border.default,
        },
        outline: {
          backgroundColor: theme.colors.background.surface,
          borderWidth: 1,
          borderColor: theme.colors.border.default,
        },
        ghost: {
          backgroundColor: 'transparent',
        },
      },
      size: {
        sm: {
          minHeight: vs(32),
          paddingHorizontal: hs(12),
          borderRadius: hs(10),
        },
        md: {
          minHeight: vs(44),
          paddingHorizontal: hs(16),
          borderRadius: hs(12),
        },
        lg: {
          minHeight: vs(48),
          paddingHorizontal: hs(20),
          borderRadius: hs(12),
        },
      },
      fullWidth: {
        true: {
          width: '100%',
        },
      },
      disabled: {
        true: {
          opacity: 0.4,
        },
      },
    },
  },
  label: {
    fontFamily: theme.fonts.semiBold,
    variants: {
      variant: {
        primary: {
          color: theme.colors.text.inverse,
        },
        accept: {
          color: theme.colors.text.inverse,
        },
        decline: {
          color: theme.colors.state.error,
        },
        neutral: {
          color: theme.colors.text.muted,
        },
        secondary: {
          color: theme.colors.text.primary,
        },
        outline: {
          color: theme.colors.text.primary,
        },
        ghost: {
          color: theme.colors.brand.primary,
        },
      },
      size: {
        sm: {
          fontSize: rf(12),
        },
        md: {
          fontSize: rf(13),
        },
        lg: {
          fontSize: rf(14),
        },
      },
    },
  },
}));

export type ButtonStyleVariants = UnistylesVariants<typeof styles>;
