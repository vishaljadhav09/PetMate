import { StyleSheet } from 'react-native-unistyles';
import { hs } from '@/theme/metrics';

// Rounded-square tiles on a warm cream fill: sm in the "Matching for" picker, md in the owner's
// own-pet list, lg in result cards and xl in the profile sheet.
export const PET_AVATAR_SIZES = {
  sm: { size: hs(40), radius: hs(12), emoji: 18 },
  md: { size: hs(56), radius: hs(16), emoji: 26 },
  lg: { size: hs(70), radius: hs(16), emoji: 30 },
  xl: { size: hs(84), radius: hs(18), emoji: 36 },
} as const;

export const styles = StyleSheet.create((theme) => ({
  box: (size: number, radius: number, tint: string) => ({
    width: size,
    height: size,
    borderRadius: radius,
    // Every portrait in the design has a hairline ring.
    borderWidth: 1,
    borderColor: theme.colors.border.subtle,
    backgroundColor: tint,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    overflow: 'hidden' as const,
  }),
  image: {
    width: '100%' as const,
    height: '100%' as const,
  },
  emoji: (fontSize: number) => ({ fontSize }),
}));
