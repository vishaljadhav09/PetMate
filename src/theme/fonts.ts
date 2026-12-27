/**
 * Font families. Names must match the keys registered with `useFonts` in
 * `app/_layout.tsx` (they come from the @expo-google-fonts packages).
 *
 * React Native needs one family per weight, so weights are separate entries
 * rather than a `fontWeight` on a single family.
 *
 * - `display*` (Fraunces): headings and pet names
 * - `regular`..`bold` (Plus Jakarta Sans): everything else
 */
export const FONTS = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  light: 'PlusJakartaSans_400Regular',
  displayRegular: 'Fraunces_400Regular',
  display: 'Fraunces_600SemiBold',
  displayBold: 'Fraunces_700Bold',
};
