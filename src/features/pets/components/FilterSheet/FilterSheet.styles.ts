import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  body: {
    gap: vs(20),
  },
  radiusHead: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
  },
  sectionLabel: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(14),
    color: theme.colors.text.primary,
  },
  radiusValue: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(14),
    color: theme.colors.brand.primary,
  },
  radiusBlock: {
    gap: vs(8),
  },
  toggles: {
    backgroundColor: theme.colors.background.surface,
    borderRadius: hs(16),
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    overflow: 'hidden' as const,
  },
  toggleRow: {
    paddingHorizontal: hs(16),
    paddingVertical: vs(8),
  },
  toggleRowDivider: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.divider,
  },
  group: {
    gap: vs(8),
  },
  groupLabel: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(14),
    color: theme.colors.text.primary,
  },
  chips: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: hs(8),
  },
  reset: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(4),
    paddingHorizontal: hs(10),
    paddingVertical: vs(8),
  },
  resetLabel: {
    fontFamily: theme.fonts.medium,
    fontSize: rf(12),
    color: theme.colors.text.muted,
  },
}));
