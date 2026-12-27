import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';
import type { ThemeColors } from '@/theme/types';
import type { BreedingStatus } from '../../types/pet.types';

function statusColors(state: ThemeColors['state'], status: BreedingStatus) {
  const colors = {
    available: { text: state.success, background: state.successBg },
    resting: { text: state.resting, background: state.restingBg },
    matched: { text: state.matched, background: state.matchedBg },
    not_available: { text: state.paused, background: state.pausedBg },
  };
  return colors[status];
}

// Compact own-pet card: portrait, name + status chip, two meta lines and a slim action footer.
export const styles = StyleSheet.create((theme) => ({
  card: {
    backgroundColor: theme.colors.background.surface,
    borderWidth: 1,
    borderColor: theme.colors.border.subtle,
    borderRadius: hs(16),
    padding: hs(14),
    shadowColor: theme.colors.shadow.color,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.33,
    shadowRadius: 8,
    elevation: theme.colors.shadow.elevationSmall,
  },
  mainRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(12),
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  // Raised so the status chip's touch area stays above the text below it.
  topRow: {
    zIndex: 1,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: hs(8),
  },
  nameRow: {
    flex: 1,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(5),
  },
  name: {
    flexShrink: 1,
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(15),
    color: theme.colors.text.primary,
  },
  statusChip: (status: BreedingStatus) => ({
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(4),
    height: vs(28),
    paddingHorizontal: hs(10),
    borderRadius: 999,
    backgroundColor: statusColors(theme.colors.state, status).background,
  }),
  statusText: (status: BreedingStatus) => ({
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(11),
    color: statusColors(theme.colors.state, status).text,
  }),
  meta: {
    marginTop: vs(2),
    fontSize: rf(12),
    color: theme.colors.text.secondary,
  },
  subMeta: {
    marginTop: vs(2),
    fontSize: rf(11),
    color: theme.colors.text.subtle,
  },
  tags: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: hs(6),
    marginTop: vs(8),
  },
  footer: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    marginTop: vs(10),
    // The links are full-height touch targets; the negative margin keeps the card compact.
    marginBottom: -vs(14),
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.subtle,
  },
  footerLink: {
    minHeight: vs(44),
    justifyContent: 'center' as const,
  },
  footerLeft: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(8),
    flexShrink: 1,
  },
  editLink: {
    fontFamily: theme.fonts.medium,
    fontSize: rf(12),
    color: theme.colors.text.muted,
  },
  dot: {
    fontSize: rf(12),
    color: theme.colors.border.dot,
  },
  docRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(4),
    flexShrink: 1,
  },
  docText: {
    fontFamily: theme.fonts.medium,
    fontSize: rf(11),
    color: theme.colors.brand.primary,
  },
  addDocText: {
    fontFamily: theme.fonts.medium,
    fontSize: rf(11),
    color: theme.colors.text.accent,
  },
  matches: {
    minHeight: vs(44),
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(4),
  },
  matchesText: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.brand.primary,
  },
  hidden: {
    fontSize: rf(11),
    color: theme.colors.text.subtle,
  },
  // Status picker rows inside the sheet.
  option: (selected: boolean) => ({
    minHeight: vs(44),
    paddingHorizontal: hs(12),
    borderRadius: hs(12),
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    backgroundColor: selected ? theme.colors.background.surfaceAlt : 'transparent',
  }),
  optionLabel: (selected: boolean) => ({
    fontFamily: selected ? theme.fonts.semiBold : theme.fonts.medium,
    fontSize: rf(14),
    color: theme.colors.text.primary,
  }),
}));
