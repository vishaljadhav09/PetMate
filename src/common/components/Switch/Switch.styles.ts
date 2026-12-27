import { StyleSheet, type UnistylesVariants } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const SWITCH_THUMB_TRAVEL = hs(19);

// Track 44x25 with a 20px thumb inset 2.5px, as in the design.
export const styles = StyleSheet.create((theme) => ({
  container: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    paddingVertical: vs(4),
    minHeight: vs(44),
    variants: {
      disabled: {
        true: {
          opacity: 0.5,
        },
      },
    },
  },
  labelBlock: {
    flex: 1,
    marginRight: hs(12),
  },
  label: {
    fontFamily: theme.fonts.medium,
    variants: {
      compact: {
        true: { fontSize: rf(12) },
        false: { fontSize: rf(13.5) },
      },
    },
  },
  description: {
    marginTop: vs(2),
    fontSize: rf(11),
    color: theme.colors.text.subtle,
  },
  switchWrapper: {
    variants: {
      size: {
        sm: {
          transform: [{ scale: 0.85 }],
        },
        md: {
          transform: [{ scale: 1.0 }],
        },
        lg: {
          transform: [{ scale: 1.15 }],
        },
      },
    },
  },
  track: {
    width: hs(44),
    height: hs(25),
    borderRadius: 999,
    backgroundColor: theme.colors.border.strong,
    variants: {
      on: {
        true: {
          backgroundColor: theme.colors.brand.primary,
        },
      },
    },
  },
  thumb: {
    position: 'absolute' as const,
    top: 2.5,
    left: 2.5,
    width: hs(20),
    height: hs(20),
    borderRadius: 999,
    backgroundColor: theme.colors.text.inverse,
    shadowColor: theme.colors.shadow.color,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.4,
    shadowRadius: 1,
    elevation: 1,
  },
}));

export type SwitchStyleVariants = UnistylesVariants<typeof styles>;
