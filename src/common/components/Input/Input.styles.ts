import { StyleSheet, type UnistylesVariants } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

// Field metrics follow the design handoff: 44px tall, 1px border, 12px radius, 14px text.
// Select and SearchBar repeat the same numbers.
export const styles = StyleSheet.create((theme) => ({
  wrapper: {
    gap: vs(5),
  },
  label: {
    fontFamily: theme.fonts.semiBold,
    color: theme.colors.text.primary,
    variants: {
      size: {
        sm: {
          fontFamily: theme.fonts.medium,
          fontSize: rf(11),
          color: theme.colors.text.muted,
        },
        md: {},
        lg: {},
      },
    },
  },
  inputContainer: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor: theme.colors.background.input,
    borderRadius: hs(12),
    borderWidth: 1,
    borderColor: theme.colors.border.input,
    gap: hs(8),
    minHeight: vs(44),
    variants: {
      size: {
        sm: {
          minHeight: vs(40),
          borderRadius: hs(10),
          paddingHorizontal: hs(12),
          backgroundColor: theme.colors.background.app,
        },
        md: {
          paddingHorizontal: hs(14),
        },
        lg: {
          paddingHorizontal: hs(14),
        },
      },
      focused: {
        true: {
          borderColor: theme.colors.border.focus,
        },
      },
      error: {
        true: {
          borderColor: theme.colors.state.error,
        },
      },
      disabled: {
        true: {
          opacity: 0.5,
        },
      },
    },
  },
  input: {
    flex: 1,
    // Lets the text box shrink on web, so a trailing icon stays inside narrow fields.
    minWidth: 0,
    color: theme.colors.text.primary,
    fontFamily: theme.fonts.regular,
    variants: {
      size: {
        sm: {
          paddingVertical: vs(8),
          fontSize: rf(12),
        },
        md: {
          paddingVertical: vs(11),
          fontSize: rf(14),
        },
        lg: {
          paddingVertical: vs(12),
          fontSize: rf(15),
        },
      },
      disabled: {
        true: {
          color: theme.colors.text.muted,
        },
      },
    },
  },
  errorText: {
    color: theme.colors.state.error,
  },
  helperText: {
    color: theme.colors.text.muted,
  },
}));

export type InputStyleVariants = UnistylesVariants<typeof styles>;
