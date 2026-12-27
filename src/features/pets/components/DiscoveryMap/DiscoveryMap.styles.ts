import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const PIN_SIZE = hs(34);
export const PIN_SIZE_SELECTED = hs(42);

export const styles = StyleSheet.create((theme) => ({
  canvas: {
    height: { xs: vs(300), md: vs(380) },
    width: '100%',
    borderRadius: hs(16),
    overflow: 'hidden' as const,
    backgroundColor: theme.colors.background.section,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  svg: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
  },
  pin: (left: number, top: number, selected: boolean) => ({
    position: 'absolute' as const,
    left: left - (selected ? PIN_SIZE_SELECTED : PIN_SIZE) / 2,
    top: top - (selected ? PIN_SIZE_SELECTED : PIN_SIZE) / 2,
    width: selected ? PIN_SIZE_SELECTED : PIN_SIZE,
    height: selected ? PIN_SIZE_SELECTED : PIN_SIZE,
    borderRadius: 999,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.colors.background.surface,
    borderWidth: selected ? 3 : 2,
    borderColor: selected ? theme.colors.brand.primary : theme.colors.border.strong,
    zIndex: selected ? 2 : 1,
  }),
  pinEmoji: {
    fontSize: rf(16),
  },
  caption: {
    position: 'absolute' as const,
    left: hs(10),
    bottom: vs(8),
    paddingHorizontal: hs(8),
    paddingVertical: vs(3),
    borderRadius: 999,
    backgroundColor: theme.colors.background.surface,
  },
}));
