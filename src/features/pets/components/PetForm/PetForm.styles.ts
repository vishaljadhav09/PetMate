import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  choiceBlock: {
    gap: vs(4),
  },
  choiceLabel: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.text.primary,
  },
  // Cells carry half the gutter each so percentage widths add up exactly.
  choices: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    marginHorizontal: -hs(3),
    rowGap: vs(6),
  },
  choiceCell: (columns: number) => ({
    width: `${100 / columns}%` as `${number}%`,
    paddingHorizontal: hs(3),
  }),
  choice: {
    minHeight: vs(36),
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: hs(10),
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.background.surface,
  },
  choiceSelected: {
    borderColor: theme.colors.brand.primary,
    backgroundColor: theme.colors.brand.primary,
  },
  choiceText: {
    fontFamily: theme.fonts.medium,
    fontSize: rf(12),
    color: theme.colors.text.secondary,
  },
  choiceTextSelected: {
    color: theme.colors.text.inverse,
  },
  error: {
    fontSize: rf(11),
    color: theme.colors.state.error,
  },
  group: {
    borderRadius: hs(14),
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.background.surface,
  },
  groupRow: {
    paddingHorizontal: hs(14),
    paddingVertical: vs(1),
  },
  groupDivider: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.divider,
  },
  // Gender beside date of birth.
  pair: {
    flexDirection: 'row' as const,
    alignItems: 'flex-start' as const,
    gap: hs(10),
  },
  pairCell: {
    flex: 1,
    gap: vs(4),
  },
  age: {
    flexDirection: 'row' as const,
    alignItems: 'flex-start' as const,
    gap: hs(8),
    padding: hs(12),
    borderRadius: hs(12),
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.background.surface,
  },
  ageWarning: {
    borderColor: theme.colors.state.warningBg,
    backgroundColor: theme.colors.state.warningBg,
  },
  ageText: {
    flex: 1,
    fontSize: rf(11.5),
    lineHeight: rf(16),
    color: theme.colors.brand.primary,
  },
  ageTextWarning: {
    color: theme.colors.state.warning,
  },
  ageLabel: {
    fontFamily: theme.fonts.bold,
    fontSize: rf(11.5),
  },
  upload: {
    minHeight: vs(46),
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(8),
    paddingHorizontal: hs(14),
    borderRadius: hs(12),
    borderWidth: 1,
    borderStyle: 'dashed' as const,
    borderColor: theme.colors.border.dot,
    backgroundColor: theme.colors.background.surface,
  },
  uploadText: {
    flex: 1,
    fontSize: rf(12),
    color: theme.colors.text.secondary,
  },
  uploadAction: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.brand.primary,
  },
}));
