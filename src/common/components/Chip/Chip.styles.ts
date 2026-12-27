import { StyleSheet, type UnistylesVariants } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  cell: {
    alignSelf: 'flex-start' as const,
  },
  container: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    borderRadius: hs(12),
    justifyContent: 'center' as const,
    variants: {
      variant: {
        solid: {
          backgroundColor: theme.colors.background.chip,
        },
        outline: {
          borderWidth: 1,
          borderColor: theme.colors.border.default,
          backgroundColor: theme.colors.background.surface,
        },
      },
      size: {
        sm: {
          paddingHorizontal: theme.metrics.spacing.p8,
          paddingVertical: theme.metrics.spacingV.p4,
          gap: theme.metrics.spacing.p4,
        },
        md: {
          minHeight: vs(36),
          paddingHorizontal: hs(14),
          gap: theme.metrics.spacing.p4,
        },
      },
      selected: {
        true: {
          backgroundColor: theme.colors.brand.primary,
          borderColor: theme.colors.brand.primary,
        },
      },
      disabled: {
        true: {
          opacity: 0.5,
        },
      },
    },
  },
  iconWrapper: {
    marginRight: theme.metrics.spacing.p4,
  },
  label: {
    fontSize: rf(12),
    color: theme.colors.text.secondary,
    variants: {
      selected: {
        true: {
          color: theme.colors.text.inverse,
        },
      },
    },
  },
}));

export type ChipStyleVariants = UnistylesVariants<typeof styles>;
