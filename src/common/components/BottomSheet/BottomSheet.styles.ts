import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

export const styles = StyleSheet.create((theme) => ({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end' as const,
    backgroundColor: theme.colors.overlay.modal,
  },
  avoider: {
    flex: 1,
    justifyContent: {
      xs: 'flex-end' as const,
      sm: 'flex-end' as const,
      md: 'center' as const,
    },
    paddingVertical: {
      xs: 0,
      md: theme.metrics.spacingV.p24,
    },
  },
  sheet: (maxHeight: number, surface: boolean) => ({
    width: '100%' as const,
    maxWidth: theme.metrics.contentMaxWidth.narrow,
    maxHeight,
    flexShrink: 1,
    alignSelf: 'center' as const,
    backgroundColor: surface ? theme.colors.background.surface : theme.colors.background.modal,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.default,
    borderTopLeftRadius: hs(24),
    borderTopRightRadius: hs(24),
    // Tablets/web show the sheet as a floating card, so the bottom corners round too.
    borderBottomLeftRadius: { xs: 0, md: hs(24) },
    borderBottomRightRadius: { xs: 0, md: hs(24) },
    overflow: 'hidden' as const,
  }),
  handleBar: (filter: boolean, white: boolean, picker: boolean) => {
    let paddingTop = vs(10);
    if (filter) paddingTop = vs(12);
    if (picker) paddingTop = vs(16);
    return {
      alignItems: 'center' as const,
      paddingTop,
      paddingBottom: picker ? vs(12) : vs(4),
      backgroundColor: white ? theme.colors.background.surface : 'transparent',
    };
  },
  handle: {
    width: hs(40),
    height: vs(4),
    borderRadius: 999,
    backgroundColor: theme.colors.border.strong,
  },
  header: (filter: boolean) => ({
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: hs(8),
    paddingHorizontal: filter ? hs(20) : hs(16),
    paddingVertical: filter ? vs(12) : vs(8),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.default,
    backgroundColor: filter ? 'transparent' : theme.colors.background.surface,
  }),
  title: {
    flex: 1,
    fontFamily: theme.fonts.display,
    fontSize: rf(18),
    color: theme.colors.text.primary,
  },
  pickerTitle: {
    paddingHorizontal: hs(16),
    paddingBottom: vs(12),
    fontFamily: theme.fonts.display,
    fontSize: rf(18),
    color: theme.colors.text.primary,
  },
  headerStart: {
    flex: 1,
  },
  // Twice SHEET_HEADER_SLOP, so neighbouring touch areas meet without overlapping.
  headerEnd: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 8,
  },
  headerButton: {
    width: hs(36),
    height: hs(36),
    borderRadius: hs(18),
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  hero: {
    flexShrink: 0,
  },
  // Handle and controls float over the photo, which runs up to the sheet's rounded corners.
  heroOverlay: {
    position: 'absolute' as const,
    top: 0,
    start: 0,
    end: 0,
  },
  heroHandleBar: {
    alignItems: 'center' as const,
    paddingTop: vs(10),
  },
  heroHandle: {
    width: hs(40),
    height: vs(4),
    borderRadius: 999,
    backgroundColor: theme.colors.overlay.imageHandle,
  },
  heroHeader: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: hs(8),
    paddingHorizontal: hs(16),
  },
  heroButton: {
    backgroundColor: theme.colors.overlay.imageControl,
  },
  body: {
    flexGrow: 0,
    flexShrink: 1,
  },
  // Without a footer the body sits against the bottom edge, so it takes the safe area.
  bodyContent: (
    variant: 'form' | 'filter' | 'picker',
    bottomInset: number,
    surface: boolean,
    hero: boolean
  ) => {
    const picker = variant === 'picker';
    const padding = variant === 'filter' || hero ? hs(20) : hs(16);
    let paddingTop = hero ? hs(16) : padding;
    if (picker) paddingTop = 0;
    return {
      paddingHorizontal: padding,
      paddingTop,
      paddingBottom: padding + bottomInset,
      // Picker rows: 8 apart on the cream sheet, 6 on the white one.
      gap: picker ? vs(surface ? 6 : 8) : 0,
    };
  },
  footer: (bottomInset: number) => ({
    flexShrink: 0,
    paddingHorizontal: hs(16),
    paddingTop: vs(16),
    paddingBottom: vs(16) + bottomInset,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.default,
    backgroundColor: theme.colors.background.surface,
  }),
}));
