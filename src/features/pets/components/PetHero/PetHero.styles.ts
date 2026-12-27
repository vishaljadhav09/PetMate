import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const HERO_HEIGHT = vs(210);
/** Leaves room for the form and keyboard while a request or report is being written. */
export const HERO_HEIGHT_COMPACT = vs(132);

export const styles = StyleSheet.create((theme) => ({
  container: (height: number, tint: string) => ({
    height,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    overflow: 'hidden' as const,
    backgroundColor: tint,
  }),
  emoji: {
    fontSize: rf(84),
  },
  caption: {
    position: 'absolute' as const,
    start: 0,
    end: 0,
    bottom: 0,
    flexDirection: 'row' as const,
    alignItems: 'flex-end' as const,
    justifyContent: 'space-between' as const,
    gap: hs(12),
    paddingHorizontal: hs(16),
    paddingBottom: vs(14),
  },
  main: {
    flex: 1,
    gap: vs(3),
  },
  nameRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(7),
  },
  name: {
    flexShrink: 1,
    fontFamily: theme.fonts.display,
    fontSize: rf(24),
    lineHeight: rf(30),
    color: theme.colors.text.onImage,
  },
  meta: {
    fontFamily: theme.fonts.medium,
    fontSize: rf(12.5),
    lineHeight: rf(17),
    color: theme.colors.text.onImage,
  },
  trailing: {
    flexShrink: 0,
    maxWidth: '45%' as const,
    alignItems: 'flex-end' as const,
    gap: vs(3),
  },
  distance: {
    fontFamily: theme.fonts.bold,
    fontSize: rf(13),
    lineHeight: rf(17),
    color: theme.colors.text.onImage,
  },
}));
