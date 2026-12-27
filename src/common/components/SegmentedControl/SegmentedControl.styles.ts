import { StyleSheet, type UnistylesVariants } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const SEGMENT_PADDING = hs(4);
export const SEGMENT_GAP = hs(4);

// A tinted track with a raised white pill under the active segment.
export const styles = StyleSheet.create((theme) => ({
  container: {
    flexDirection: 'row' as const,
    borderRadius: hs(12),
    padding: SEGMENT_PADDING,
    gap: SEGMENT_GAP,
    position: 'relative' as const,
    variants: {
      tone: {
        chip: { backgroundColor: theme.colors.background.chip },
        muted: { backgroundColor: theme.colors.background.surfaceAlt },
      },
      disabled: {
        true: {
          opacity: 0.5,
        },
      },
    },
  },
  indicator: {
    position: 'absolute' as const,
    top: SEGMENT_PADDING,
    bottom: SEGMENT_PADDING,
    left: SEGMENT_PADDING,
    backgroundColor: theme.colors.background.surface,
    elevation: 1,
    shadowColor: theme.colors.shadow.color,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.45,
    shadowRadius: 2,
    variants: {
      size: {
        md: { borderRadius: hs(9) },
        lg: { borderRadius: hs(10) },
      },
    },
  },
  // The cell shares the row equally and sits above the indicator.
  segment: {
    flex: 1,
    zIndex: 1,
  },
  segmentContent: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingHorizontal: hs(4),
    variants: {
      size: {
        md: { height: vs(36) },
        lg: { height: vs(40) },
      },
    },
  },
  segmentIcon: {
    marginRight: hs(4),
  },
  segmentText: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    textAlign: 'center' as const,
  },
  count: (selected: boolean) => ({
    marginLeft: hs(6),
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: selected ? theme.colors.brand.primary : theme.colors.text.subtle,
  }),
}));

export type SegmentedControlStyleVariants = UnistylesVariants<typeof styles>;
