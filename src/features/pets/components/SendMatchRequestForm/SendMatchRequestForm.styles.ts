import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  card: {
    gap: vs(12),
    padding: hs(14),
    borderRadius: hs(16),
    borderWidth: 1,
    borderColor: theme.colors.brand.secondaryVariant,
    backgroundColor: theme.colors.background.surface,
  },
  head: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: hs(8),
  },
  title: {
    flexShrink: 1,
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(14),
    color: theme.colors.text.primary,
  },
  offering: {
    fontSize: rf(11),
    color: theme.colors.text.muted,
  },
  actions: {
    flexDirection: 'row' as const,
    gap: hs(8),
  },
  cancel: {
    flex: 1,
  },
  send: {
    flex: 2,
  },
  button: {
    minHeight: vs(40),
    borderRadius: hs(10),
  },
  cancelButton: {
    minHeight: vs(40),
    borderRadius: hs(10),
    borderColor: theme.colors.border.input,
  },
}));
