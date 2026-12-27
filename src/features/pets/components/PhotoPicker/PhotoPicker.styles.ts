import { StyleSheet } from 'react-native-unistyles';
import { hs, MIN_TOUCH } from '@/theme/metrics';

const THUMB_SIZE = hs(62);

export const styles = StyleSheet.create((theme) => ({
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: hs(14),
    overflow: 'hidden' as const,
    backgroundColor: theme.colors.background.chip,
  },
  image: {
    width: '100%' as const,
    height: '100%' as const,
  },
  addTile: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: hs(14),
    borderWidth: 1,
    borderStyle: 'dashed' as const,
    borderColor: theme.colors.border.strong,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.colors.background.surface,
  },
  removeAnchor: {
    position: 'absolute' as const,
    top: 0,
    right: 0,
  },
  // The thumbnail clips its content, so the touch area is a real box rather than a hitSlop.
  removeTarget: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    padding: hs(4),
    alignItems: 'flex-end' as const,
  },
  removeBadge: {
    width: hs(22),
    height: hs(22),
    borderRadius: hs(11),
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.colors.background.surface,
  },
}));
