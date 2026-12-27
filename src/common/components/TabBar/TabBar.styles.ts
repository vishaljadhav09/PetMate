import { StyleSheet } from 'react-native-unistyles';
import { hs, rf, vs } from '@/theme/metrics';

// A flush bottom bar with a hairline top border; the active tab sits in a soft green pill.
export const styles = StyleSheet.create((theme) => ({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.colors.background.tabBar,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.subtle,
    paddingTop: vs(6),
    paddingHorizontal: hs(8),
  },
  // Keeps the tabs a comfortable width on tablets/web instead of spreading edge to edge.
  row: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: theme.metrics.contentMaxWidth.narrow,
    alignSelf: 'center',
  },
  tabCell: {
    flex: 1,
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: vs(50),
    gap: vs(2),
  },
  iconPill: {
    width: hs(46),
    height: vs(26),
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: theme.colors.state.successBg,
  },
  label: {
    fontSize: rf(10.5),
    fontFamily: theme.fonts.semiBold,
  },
  labelActive: {
    fontFamily: theme.fonts.semiBold,
    color: theme.colors.brand.primary,
  },
  labelInactive: {
    color: theme.colors.text.subtle,
  },
  badge: {
    position: 'absolute',
    top: 0,
    left: '50%',
    marginLeft: hs(3),
    minWidth: hs(15),
    height: hs(15),
    borderRadius: hs(8),
    borderWidth: 2,
    borderColor: theme.colors.background.tabBar,
    paddingHorizontal: hs(3),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.brand.primary,
    zIndex: 2,
  },
  badgeText: {
    fontSize: rf(9),
    lineHeight: rf(11),
    fontFamily: theme.fonts.bold,
    color: theme.colors.text.inverse,
  },
}));
