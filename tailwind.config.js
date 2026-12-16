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
        app: { DEFAULT: '#F8F3EB', dark: '#151A14' },
        surface: { DEFAULT: '#FFFFFF', dark: '#1D241B' },
        'surface-alt': { DEFAULT: '#F4EADE', dark: '#262F24' },
        chip: { DEFAULT: '#EDE3D3', dark: '#2B3529' },
        section: { DEFAULT: '#E6EADF', dark: '#22301F' },
        border: { DEFAULT: '#E8DFCF', dark: '#3A4536' },
        brand: {
          primary: { DEFAULT: '#4F6244', dark: '#A8BF95' },
          secondary: { DEFAULT: '#3B4C39', dark: '#D6E0CB' },
          tertiary: { DEFAULT: '#F1AC45', dark: '#F1AC45' },
        },
        ink: { DEFAULT: '#26302A', dark: '#F4EADE' },
        'ink-secondary': { DEFAULT: '#5A6652', dark: '#CFD6C6' },
        'ink-muted': { DEFAULT: '#5F6B5E', dark: '#A6AF9E' },
        state: {
          success: { DEFAULT: '#4F6244', dark: '#A8BF95' },
          'success-bg': { DEFAULT: '#E6EADF', dark: 'rgba(168, 191, 149, 0.18)' },
          warning: { DEFAULT: '#B07A1F', dark: '#F1AC45' },
          'warning-bg': { DEFAULT: '#FBEBCF', dark: 'rgba(241, 172, 69, 0.18)' },
          error: { DEFAULT: '#CF463F', dark: '#F0847D' },
          'error-bg': { DEFAULT: '#FCE6E4', dark: 'rgba(233, 96, 90, 0.18)' },
          info: { DEFAULT: '#4F7D92', dark: '#88ADC0' },
          'info-bg': { DEFAULT: '#E4EFF4', dark: 'rgba(136, 173, 192, 0.16)' },
        },
      },
      fontFamily: {
        display: ['Fraunces_600SemiBold'],
        'display-bold': ['Fraunces_700Bold'],
        sans: ['WorkSans_400Regular'],
        'sans-medium': ['WorkSans_500Medium'],
        'sans-semibold': ['WorkSans_600SemiBold'],
        'sans-bold': ['WorkSans_700Bold'],
      },
    },
  },
  plugins: [],
};
