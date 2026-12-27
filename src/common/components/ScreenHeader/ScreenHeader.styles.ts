import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  // Tab heading: serif title, muted subtitle, optional action on the right, hairline underneath.
  root: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: hs(8),
    borderBottomColor: theme.colors.border.subtle,
    variants: {
      divider: {
        true: { paddingBottom: vs(12), borderBottomWidth: 1 },
        false: { marginBottom: vs(12) },
      },
      align: {
        center: {},
        top: { alignItems: 'flex-start' as const },
      },
    },
  },
  titleBlock: {
    flex: 1,
  },
  title: {
    fontFamily: theme.fonts.display,
    fontSize: rf(28),
    lineHeight: rf(35),
    letterSpacing: -0.5,
    color: theme.colors.text.primary,
  },
  subtitle: {
    marginTop: vs(2),
    fontSize: rf(12),
    lineHeight: rf(16),
    color: theme.colors.text.muted,
  },
  // Pushed screens: back button, 18px title (.modal-title) and an end slot.
  back: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: hs(8),
    paddingBottom: vs(14),
  },
  backLeft: {
    flex: 1,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(4),
  },
  backTitle: {
    flex: 1,
    fontSize: rf(18),
    color: theme.colors.text.primary,
  },
}));
