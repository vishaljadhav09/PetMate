import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme, rt) => ({
  container: {
    minHeight: rt.insets.top + vs(56),
    paddingTop: rt.insets.top,
    paddingHorizontal: {
      xs: hs(16),
      sm: hs(16),
      md: theme.metrics.spacing.p24,
      lg: theme.metrics.spacing.p32,
    },
    backgroundColor: theme.colors.background.app,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.subtle,
  },
  // Same max width as the screen content below so the bar lines up on tablets.
  inner: {
    flex: 1,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    width: '100%',
    maxWidth: theme.metrics.contentMaxWidth.wide,
    alignSelf: 'center' as const,
  },
  wordmark: {
    flexDirection: 'row' as const,
    alignItems: 'baseline' as const,
  },
  wordmarkDot: {
    color: theme.colors.brand.primary,
  },
  wordmarkText: {
    fontFamily: theme.fonts.displayBold,
    fontSize: rf(23),
    letterSpacing: -0.6,
    color: theme.colors.text.primary,
  },
  account: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(8),
    minHeight: vs(44),
    paddingStart: hs(6),
    paddingEnd: hs(10),
  },
  avatar: {
    width: hs(28),
    height: hs(28),
    borderRadius: hs(14),
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.colors.brand.primary,
  },
  initials: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(11),
    color: theme.colors.text.inverse,
  },
  accountName: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.text.primary,
  },
}));
