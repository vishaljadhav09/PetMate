import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  container: {
    gap: vs(8),
  },
  toggle: {
    minHeight: vs(44),
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(6),
  },
  toggleText: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.brand.primary,
  },
  panel: {
    gap: vs(8),
    padding: hs(12),
    borderRadius: hs(12),
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.background.app,
  },
  image: {
    width: '100%',
    height: vs(280),
  },
  caption: {
    fontSize: rf(11),
    color: theme.colors.text.muted,
  },
}));
