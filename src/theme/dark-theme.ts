import type { ThemeColors } from './types';

/** Dark PetMate theme (Biota palette): lifted olive and cream on deep forest surfaces. */
export const darkColors: ThemeColors = {
  mode: 'dark',

  avatar: ['#A8BF95', '#F0847D', '#F1AC45', '#D6E0CB', '#88ADC0', '#A9744F'],

  brand: {
    primary: '#A8BF95',
    secondary: '#D6E0CB',
    tertiary: '#F1AC45',
    primaryVariant: '#BFD2AE',
    secondaryVariant: '#3B4C39',
  },

  background: {
    app: '#151A14',
    surface: '#1D241B',
    surfaceAlt: '#262F24',
    chip: '#2B3529',
    section: '#22301F',
    elevated: '#242D22',
    input: '#1D241B',
    disabled: '#2B3529',
    modal: '#1D241B',
    tabBar: 'rgba(21, 26, 20, 0.92)',
  },

  text: {
    primary: '#F4EADE',
    secondary: '#CFD6C6',
    tertiary: '#A6AF9E',
    muted: '#A6AF9E',
    subtle: '#A6AF9E',
    inverse: '#151A14',
    accent: '#F1AC45',
    link: '#A8BF95',
    linkHover: '#BFD2AE',
    onImage: '#FFFFFF',
  },

  border: {
    default: '#3A4536',
    subtle: '#2B3529',
    strong: '#52604B',
    input: '#3A4536',
    dot: '#52604B',
    divider: '#2B3529',
    danger: '#5C3A33',
    focus: '#A8BF95',
    disabled: '#2B3529',
  },

  icon: {
    primary: '#A8BF95',
    secondary: '#D6E0CB',
    tertiary: '#A6AF9E',
    subtle: '#A6AF9E',
    muted: '#52604B',
    inverse: '#151A14',
    accent: '#F1AC45',
    heart: '#F0847D',
    onImage: '#FFFFFF',
    onImageHeart: '#F0847D',
    onImageVerified: '#86EFAC',
  },

  state: {
    success: '#A8BF95',
    successBg: 'rgba(168, 191, 149, 0.18)',
    warning: '#F1AC45',
    warningBg: 'rgba(241, 172, 69, 0.18)',
    error: '#F0847D',
    errorBg: 'rgba(233, 96, 90, 0.18)',
    info: '#88ADC0',
    infoBg: 'rgba(136, 173, 192, 0.16)',
    mutedBg: 'rgba(166, 175, 158, 0.16)',
    paused: '#A6AF9E',
    pausedBg: '#262F24',
    resting: '#CFD6C6',
    restingBg: '#2B3529',
    matched: '#C4B5FD',
    matchedBg: 'rgba(167, 139, 250, 0.18)',
    declineBg: '#2B3529',
    disabled: '#52604B',
  },

  overlay: {
    modal: 'rgba(0, 0, 0, 0.7)',
    pressed: 'rgba(168, 191, 149, 0.15)',
    hover: 'rgba(168, 191, 149, 0.08)',
    focus: 'rgba(168, 191, 149, 0.2)',
    ripple: 'rgba(255, 255, 255, 0.2)',
    shadow: 'rgba(0, 0, 0, 0.5)',
    imageControl: 'rgba(28, 25, 23, 0.6)',
    imageHandle: 'rgba(255, 255, 255, 0.7)',
  },

  gradient: {
    primary: ['#22301F', '#A8BF95'],
    secondary: ['#A8BF95', '#BFD2AE'],
    accent: ['#3B4C39', '#F1AC45'],
    success: ['#4F6244', '#A8BF95'],
    highlight: ['#F1AC45', '#F4EADE'],
    imageScrim: ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.78)'],
  },

  shadow: {
    color: 'rgba(0, 0, 0, 0.5)',
    elevation: 6,
    elevationSmall: 2,
    elevationMedium: 6,
    elevationLarge: 12,
  },
};

export default darkColors;
