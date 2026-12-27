import { StyleSheet, type UnistylesVariants } from 'react-native-unistyles';
import { hs } from '@/theme/metrics';

export const BUTTON_SIZES = { sm: hs(32), md: hs(40), lg: hs(48) };

export const styles = StyleSheet.create((theme) => ({
  container: {
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    variants: {
      variant: {
        primary: {
          backgroundColor: theme.colors.brand.primary,
        },
        secondary: {
          backgroundColor: theme.colors.background.surfaceAlt,
        },
        outline: {
          borderWidth: 1,
          borderColor: theme.colors.border.default,
          backgroundColor: 'transparent',
        },
        ghost: {
          backgroundColor: 'transparent',
        },
      },
      size: {
        sm: {
          width: BUTTON_SIZES.sm,
          height: BUTTON_SIZES.sm,
          borderRadius: hs(16),
        },
        md: {
          width: BUTTON_SIZES.md,
          height: BUTTON_SIZES.md,
          borderRadius: hs(20),
        },
        lg: {
          width: BUTTON_SIZES.lg,
          height: BUTTON_SIZES.lg,
          borderRadius: hs(24),
        },
      },
      disabled: {
        true: {
          opacity: 0.5,
        },
      },
    },
  },
}));

export const ICON_SIZES: Record<string, number> = {
  sm: hs(16),
  md: hs(20),
  lg: hs(24),
};

export type IconButtonStyleVariants = UnistylesVariants<typeof styles>;
