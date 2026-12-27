import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';
import type { ThemeColors } from '@/theme/types';
import type { MatchRequestStatus } from '../../types';

// Request card: paired pet portraits, owner + rating, status, message, proposed date, actions.
const QUIET_STATUSES: MatchRequestStatus[] = ['declined', 'cancelled'];

function statusColor(theme: { colors: ThemeColors }, status: MatchRequestStatus) {
  if (status === 'new') return theme.colors.text.accent;
  if (QUIET_STATUSES.includes(status)) return theme.colors.text.subtle;
  return theme.colors.brand.primary;
}

export const styles = StyleSheet.create((theme) => ({
  card: {
    padding: hs(16),
    borderColor: theme.colors.border.subtle,
    elevation: theme.colors.shadow.elevationSmall,
    shadowColor: theme.colors.shadow.color,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.33,
    shadowRadius: 8,
  },
  body: {
    gap: vs(12),
  },
  top: {
    flexDirection: 'row' as const,
    alignItems: 'flex-start' as const,
    justifyContent: 'space-between' as const,
    gap: hs(8),
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(12),
  },
  pair: {
    paddingRight: hs(8),
    paddingBottom: vs(4),
  },
  secondaryAvatar: {
    position: 'absolute' as const,
    right: 0,
    bottom: 0,
    borderRadius: hs(14),
    borderWidth: 2,
    borderColor: theme.colors.background.surface,
    overflow: 'hidden' as const,
  },
  heading: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(4),
  },
  ownerName: {
    flexShrink: 1,
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(14),
    color: theme.colors.text.primary,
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
  pairMeta: {
    marginTop: vs(2),
    fontSize: rf(12),
    color: theme.colors.text.muted,
  },
  statusBlock: {
    alignItems: 'flex-end' as const,
  },
  statusText: (status: MatchRequestStatus) => ({
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    textTransform: 'capitalize' as const,
    color: statusColor(theme, status),
  }),
  timeAgo: {
    marginTop: vs(2),
    fontSize: rf(11),
    color: theme.colors.text.subtle,
  },
  messageText: {
    fontSize: rf(13.5),
    lineHeight: rf(19.5),
    color: theme.colors.text.primary,
  },
  dateRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(6),
  },
  dateText: {
    fontSize: rf(12),
    color: theme.colors.text.subtle,
  },
  note: {
    fontSize: rf(12.5),
    color: theme.colors.text.secondary,
  },
  actions: {
    flexDirection: 'row' as const,
    gap: hs(10),
    paddingTop: vs(10),
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.subtle,
  },
  action: {
    flex: 1,
  },
  actionButton: {
    minHeight: vs(42),
    borderRadius: hs(12),
  },
  phoneUnlock: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    paddingTop: vs(10),
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.subtle,
  },
  phoneBlock: {
    flexShrink: 1,
  },
  copy: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(6),
    height: vs(38),
    paddingHorizontal: hs(14),
    borderRadius: hs(12),
    backgroundColor: theme.colors.background.chip,
  },
  copyText: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.brand.primary,
  },
  unlockLabel: {
    fontSize: rf(11),
    color: theme.colors.text.subtle,
  },
  phone: {
    marginTop: vs(1),
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(14),
    color: theme.colors.text.primary,
  },
}));
