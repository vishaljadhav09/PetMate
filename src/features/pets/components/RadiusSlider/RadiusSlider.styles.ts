import { StyleSheet } from 'react-native-unistyles';
import { hs, vs } from '@/theme/metrics';

export const THUMB_SIZE = hs(20);

export const styles = StyleSheet.create((theme) => ({
  touch: {
    height: vs(44),
    justifyContent: 'center' as const,
  },
  track: {
    height: vs(5),
    borderRadius: 999,
    backgroundColor: theme.colors.border.strong,
  },
  fill: (fraction: number) => ({
    height: '100%' as const,
    width: `${fraction * 100}%` as `${number}%`,
    borderRadius: 999,
    backgroundColor: theme.colors.brand.primary,
  }),
  thumb: (left: number) => ({
    position: 'absolute' as const,
    left,
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: theme.colors.brand.primary,
    borderWidth: 2,
    borderColor: theme.colors.background.surface,
    elevation: 2,
    shadowColor: theme.colors.shadow.color,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
  }),
}));
