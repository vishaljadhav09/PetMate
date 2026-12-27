/**
 * NativeWind (Tailwind) config.
 *
 * Every color below mirrors a token in `src/theme/light-theme.ts` (base value)
 * and `src/theme/dark-theme.ts` (the `-dark` suffix). The two files must stay in
 * sync — `src/theme/__tests__/tailwindParity.test.ts` fails if they drift.
 *
 * Class name -> theme token:
 *   app           -> background.app          section   -> background.section
 *   surface       -> background.surface      border    -> border.default
 *   surface-alt   -> background.surfaceAlt   ink       -> text.primary
 *   ink-secondary -> text.secondary          ink-muted -> text.muted
 *   brand-*       -> brand.*                 state-*   -> state.*
 *
 * `darkMode: 'media'` follows the OS color scheme automatically for now. It is
 * NOT yet wired to this app's existing manual light/dark toggle
 * (`src/theme/themeManager.ts`, still unistyles-driven) — that reconciliation
 * belongs to the full NativeWind cutover described in the `build-feature` skill.
 */
module.exports = {
  darkMode: 'media',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        app: { DEFAULT: '#FAF7F2', dark: '#151A14' },
        surface: { DEFAULT: '#FFFFFF', dark: '#1D241B' },
        'surface-alt': { DEFAULT: '#F1ECE3', dark: '#262F24' },
        chip: { DEFAULT: '#EFE9DD', dark: '#2B3529' },
        section: { DEFAULT: '#E8EBEA', dark: '#22301F' },
        border: { DEFAULT: '#E7E0D5', dark: '#3A4536' },
        brand: {
          primary: { DEFAULT: '#1F4E3D', dark: '#A8BF95' },
          secondary: { DEFAULT: '#173D2F', dark: '#D6E0CB' },
          tertiary: { DEFAULT: '#B45309', dark: '#F1AC45' },
        },
        ink: { DEFAULT: '#1C1917', dark: '#F4EADE' },
        'ink-secondary': { DEFAULT: '#44403C', dark: '#CFD6C6' },
        'ink-muted': { DEFAULT: '#6B655E', dark: '#A6AF9E' },
        state: {
          success: { DEFAULT: '#1F4E3D', dark: '#A8BF95' },
          'success-bg': { DEFAULT: '#E9EDEC', dark: 'rgba(168, 191, 149, 0.18)' },
          warning: { DEFAULT: '#B45309', dark: '#F1AC45' },
          'warning-bg': { DEFAULT: '#FBEBCF', dark: 'rgba(241, 172, 69, 0.18)' },
          error: { DEFAULT: '#9A3412', dark: '#F0847D' },
          'error-bg': { DEFAULT: '#F4EAE7', dark: 'rgba(233, 96, 90, 0.18)' },
          info: { DEFAULT: '#4F7D92', dark: '#88ADC0' },
          'info-bg': { DEFAULT: '#E4EFF4', dark: 'rgba(136, 173, 192, 0.16)' },
          resting: { DEFAULT: '#57534E', dark: '#CFD6C6' },
          'resting-bg': { DEFAULT: '#F1ECE3', dark: '#2B3529' },
          matched: { DEFAULT: '#4C1D95', dark: '#C4B5FD' },
          'matched-bg': { DEFAULT: '#EDE9F2', dark: 'rgba(167, 139, 250, 0.18)' },
        },
      },
      fontFamily: {
        display: ['Fraunces_600SemiBold'],
        'display-bold': ['Fraunces_700Bold'],
        sans: ['PlusJakartaSans_400Regular'],
        'sans-medium': ['PlusJakartaSans_500Medium'],
        'sans-semibold': ['PlusJakartaSans_600SemiBold'],
        'sans-bold': ['PlusJakartaSans_700Bold'],
      },
    },
  },
  plugins: [],
};
