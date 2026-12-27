import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

// Nearby result card: 70px portrait beside name, distance, facts and an owner/action footer.
export const styles = StyleSheet.create((theme) => ({
  card: {
    padding: hs(14),
    borderColor: theme.colors.border.subtle,
    elevation: theme.colors.shadow.elevationSmall,
    shadowColor: theme.colors.shadow.color,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.33,
    shadowRadius: 8,
  },
  row: {
    flexDirection: 'row' as const,
    alignItems: 'flex-start' as const,
    gap: hs(12),
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  // Raised so the heart's touch area, which overhangs the row, stays above the text below it.
  nameRow: {
    zIndex: 1,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: hs(8),
  },
  nameGroup: {
    flexShrink: 1,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(4),
  },
  trailing: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(8),
  },
  name: {
    flexShrink: 1,
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(15.5),
    lineHeight: rf(21),
    color: theme.colors.text.primary,
  },
  distance: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.brand.primary,
  },
  // A 44pt target around the 16px heart; the negative margin keeps the row at text height.
  heart: {
    width: hs(44),
    height: hs(44),
    margin: -hs(14),
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  meta: {
    marginTop: vs(2),
    fontSize: rf(12),
    lineHeight: rf(16),
    color: theme.colors.text.secondary,
  },
  facts: {
    marginTop: vs(2),
    fontSize: rf(11),
    lineHeight: rf(15),
    color: theme.colors.text.subtle,
  },
  footer: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: hs(8),
    marginTop: vs(10),
    paddingTop: vs(10),
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.subtle,
  },
  owner: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(4),
    flexShrink: 1,
  },
  ownerName: {
    fontFamily: theme.fonts.medium,
    fontSize: rf(12),
    color: theme.colors.text.primary,
    flexShrink: 1,
  },
  ownerDot: {
    fontSize: rf(12),
    color: theme.colors.border.dot,
  },
  rating: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.text.primary,
  },
  action: {
    minHeight: vs(30),
    paddingHorizontal: hs(12),
    borderRadius: hs(10),
  },
}));
