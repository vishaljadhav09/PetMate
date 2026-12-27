import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  trigger: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(10),
    minHeight: vs(54),
    paddingVertical: vs(10),
    paddingHorizontal: hs(12),
    borderRadius: hs(16),
    borderWidth: 1,
    borderColor: theme.colors.border.subtle,
    backgroundColor: theme.colors.background.surface,
  },
  triggerText: {
    flex: 1,
  },
  label: {
    fontSize: rf(11),
    lineHeight: rf(14),
    color: theme.colors.text.subtle,
  },
  value: {
    marginTop: vs(2),
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(13.5),
    lineHeight: rf(19),
    color: theme.colors.text.primary,
  },
  option: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(10),
    padding: hs(10),
    borderRadius: hs(12),
  },
  optionSelected: {
    backgroundColor: theme.colors.background.surfaceAlt,
  },
  optionName: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(14),
    color: theme.colors.text.primary,
  },
  optionMeta: {
    marginTop: vs(1),
    fontSize: rf(12),
    color: theme.colors.text.muted,
  },
}));
