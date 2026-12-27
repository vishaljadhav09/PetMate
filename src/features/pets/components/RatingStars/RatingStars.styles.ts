import { StyleSheet } from 'react-native-unistyles';
import { hs, MIN_TOUCH } from '@/theme/metrics';

// .stars / .star in the prototype: 4px apart, marigold when filled, hairline-grey when empty.
export const styles = StyleSheet.create((theme) => ({
  row: {
    flexDirection: 'row' as const,
    gap: hs(4),
  },
  // The targets supply the spacing between the stars.
  rowInteractive: {
    gap: 0,
  },
  target: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  star: {
    color: theme.colors.border.default,
  },
  filled: {
    color: theme.colors.brand.tertiary,
  },
  size: (fontSize: number) => ({ fontSize }),
}));
