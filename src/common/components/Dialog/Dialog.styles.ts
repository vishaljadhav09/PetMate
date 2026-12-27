import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

// A bottom sheet over a dimmed backdrop, as in the prototype's .modal-overlay / .modal-sheet.
export const styles = StyleSheet.create((theme, rt) => ({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end' as const,
    backgroundColor: theme.colors.overlay.modal,
  },
  // Fills the backdrop so the sheet's percentage max height has something to resolve against.
  keyboardAvoider: {
    flex: 1,
    justifyContent: 'flex-end' as const,
  },
  sheet: {
    width: '100%',
    maxWidth: theme.metrics.contentMaxWidth.narrow,
    maxHeight: '88%',
    alignSelf: 'center' as const,
    backgroundColor: theme.colors.background.modal,
    borderTopLeftRadius: hs(24),
    borderTopRightRadius: hs(24),
  },
  sheetContent: {
    paddingTop: vs(18),
    paddingHorizontal: hs(16),
    paddingBottom: Math.max(rt.insets.bottom + vs(8), vs(22)),
  },
  head: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    marginBottom: vs(14),
  },
  title: {
    flex: 1,
    fontFamily: theme.fonts.display,
    fontSize: rf(18),
    color: theme.colors.text.primary,
  },
  close: {
    width: hs(36),
    height: hs(36),
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  closeGlyph: {
    fontSize: rf(20),
    color: theme.colors.text.secondary,
  },
  message: {
    color: theme.colors.text.secondary,
    fontSize: rf(13.5),
    lineHeight: rf(13.5 * 1.55),
    marginBottom: vs(14),
  },
  actions: {
    flexDirection: 'row' as const,
    gap: hs(8),
    marginTop: vs(14),
  },
  action: {
    flex: 1,
  },
}));
