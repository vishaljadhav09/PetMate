import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  card: {
    gap: vs(4),
    padding: hs(14),
    backgroundColor: theme.colors.background.surface,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    borderRadius: hs(16),
  },
  line: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(6),
  },
  nameLine: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(8),
  },
  name: {
    flexShrink: 1,
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(14),
    color: theme.colors.text.primary,
  },
  verified: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(4),
  },
  verifiedLabel: {
    fontSize: rf(11),
    color: theme.colors.text.muted,
  },
  place: {
    fontSize: rf(12),
    color: theme.colors.text.subtle,
    flexShrink: 1,
  },
  dot: {
    fontSize: rf(12),
    color: theme.colors.border.dot,
  },
  rating: {
    fontFamily: theme.fonts.medium,
    fontSize: rf(12),
    color: theme.colors.text.primary,
  },
}));
