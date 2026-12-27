import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  card: {
    gap: vs(14),
    padding: hs(16),
    borderRadius: hs(16),
    borderWidth: 1,
    borderColor: theme.colors.border.subtle,
    backgroundColor: theme.colors.background.surface,
    shadowColor: theme.colors.shadow.color,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.33,
    shadowRadius: 8,
    elevation: theme.colors.shadow.elevationSmall,
  },
  identityRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(14),
  },
  ring: {
    padding: hs(4),
    borderRadius: 999,
    backgroundColor: theme.colors.state.successBg,
  },
  info: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(6),
  },
  name: {
    flexShrink: 1,
    fontFamily: theme.fonts.display,
    fontSize: rf(18),
    color: theme.colors.text.primary,
  },
  location: {
    marginTop: vs(2),
    fontSize: rf(12),
    color: theme.colors.text.muted,
  },
  bio: {
    fontSize: rf(12.5),
    lineHeight: rf(18),
    color: theme.colors.text.secondary,
  },
  email: {
    marginTop: vs(1),
    fontSize: rf(12),
    color: theme.colors.text.subtle,
  },
  statsRow: {
    flexDirection: 'row' as const,
    paddingTop: vs(12),
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.subtle,
  },
  statCell: (position: 'first' | 'middle' | 'last') => ({
    flex: 1,
    paddingLeft: position === 'first' ? 0 : hs(8),
    paddingRight: position === 'last' ? 0 : hs(8),
    borderLeftWidth: position === 'first' ? 0 : 1,
    borderLeftColor: theme.colors.border.subtle,
  }),
  statLabel: {
    fontSize: rf(11),
    color: theme.colors.text.subtle,
  },
  statValueRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(4),
    marginTop: vs(2),
  },
  statValue: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(16),
    color: theme.colors.text.primary,
  },
  statSub: (accent: boolean) => ({
    marginTop: vs(1),
    fontSize: rf(11),
    color: accent ? theme.colors.brand.primary : theme.colors.text.subtle,
  }),
}));
