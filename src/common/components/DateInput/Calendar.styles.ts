import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  calendar: {
    gap: vs(8),
  },
  header: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
  },
  arrow: {
    width: hs(44),
    height: vs(44),
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  arrowDisabled: {
    opacity: 0.3,
  },
  title: {
    minHeight: vs(44),
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(6),
  },
  titleText: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(15),
    color: theme.colors.text.primary,
  },
  grid: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
  },
  dayCell: {
    width: `${100 / 7}%` as `${number}%`,
    alignItems: 'center' as const,
  },
  wideCell: {
    width: `${100 / 3}%` as `${number}%`,
    padding: hs(3),
  },
  weekday: {
    fontFamily: theme.fonts.medium,
    fontSize: rf(11),
    color: theme.colors.text.muted,
  },
  cellTarget: {
    alignSelf: 'stretch' as const,
    alignItems: 'center' as const,
  },
  cell: {
    alignSelf: 'stretch' as const,
    minHeight: vs(40),
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: hs(10),
  },
  cellSelected: {
    backgroundColor: theme.colors.brand.primary,
  },
  cellText: {
    fontSize: rf(13),
    color: theme.colors.text.primary,
  },
  cellTextDisabled: {
    color: theme.colors.text.muted,
    opacity: 0.4,
  },
  cellTextSelected: {
    color: theme.colors.text.inverse,
  },
}));
