import type { ThemeColors } from './types';

/**
 * Light PetMate theme: deep forest green on warm cream with stone-toned text,
 * burnt-orange accent (ratings) and a clay red for the favorite heart.
 */
export const lightColors: ThemeColors = {
  mode: 'light',

  avatar: ['#1F4E3D', '#9A3412', '#B45309', '#173D2F', '#4F7D92', '#8C5A3C'],

  brand: {
    primary: '#1F4E3D',
    secondary: '#173D2F',
    tertiary: '#B45309',
    primaryVariant: '#173D2F',
    secondaryVariant: '#C9D8CF',
  },

  background: {
    app: '#FAF7F2',
    surface: '#FFFFFF',
    surfaceAlt: '#F1ECE3',
    chip: '#EFE9DD',
    section: '#E8EBEA',
    elevated: '#FFFFFF',
    input: '#FFFFFF',
    disabled: '#E7E0D5',
    modal: '#FAF7F2',
    tabBar: '#FFFFFF',
  },

  text: {
    primary: '#1C1917',
    secondary: '#44403C',
    tertiary: '#6B655E',
    muted: '#6B655E',
    subtle: '#8C857D',
    inverse: '#FFFFFF',
    accent: '#B45309',
    link: '#1F4E3D',
    linkHover: '#173D2F',
    onImage: '#FFFFFF',
  },

  border: {
    default: '#E7E0D5',
    subtle: 'rgba(28, 25, 23, 0.06)',
    strong: '#D6CFC3',
    input: '#DED6C8',
    dot: '#C7BFA9',
    divider: '#F0EAE0',
    danger: '#E7D3CE',
    focus: '#1F4E3D',
    disabled: '#E7E0D5',
  },

  icon: {
    primary: '#1F4E3D',
    secondary: '#44403C',
    tertiary: '#6B655E',
    subtle: '#8C857D',
    muted: '#D6CFC3',
    inverse: '#FFFFFF',
    accent: '#B45309',
    heart: '#9A3412',
    onImage: '#FFFFFF',
    onImageHeart: '#F0847D',
    onImageVerified: '#86EFAC',
  },

  state: {
    success: '#1F4E3D',
    successBg: '#E9EDEC',
    warning: '#B45309',
    warningBg: '#FBEBCF',
    error: '#9A3412',
    errorBg: '#F4EAE7',
    info: '#4F7D92',
    infoBg: '#E4EFF4',
    mutedBg: '#EFE9DD',
    paused: '#78716C',
    pausedBg: '#F4F1EC',
    resting: '#57534E',
    restingBg: '#F1ECE3',
    matched: '#4C1D95',
    matchedBg: '#EDE9F2',
    declineBg: '#F4EFE6',
    disabled: '#D6CFC3',
  },

  overlay: {
    modal: 'rgba(0, 0, 0, 0.45)',
    pressed: 'rgba(31, 78, 61, 0.12)',
    hover: 'rgba(31, 78, 61, 0.08)',
    focus: 'rgba(31, 78, 61, 0.15)',
    ripple: 'rgba(255, 255, 255, 0.25)',
    shadow: 'rgba(28, 25, 23, 0.1)',
    imageControl: 'rgba(28, 25, 23, 0.6)',
    imageHandle: 'rgba(255, 255, 255, 0.7)',
  },

  gradient: {
    primary: ['#173D2F', '#1F4E3D'],
    secondary: ['#1F4E3D', '#4E7365'],
    accent: ['#173D2F', '#B45309'],
    success: ['#1F4E3D', '#4E7365'],
    highlight: ['#F2ECE1', '#B45309'],
    imageScrim: ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.78)'],
  },

  shadow: {
    color: 'rgba(28, 25, 23, 0.18)',
    elevation: 3,
    elevationSmall: 1,
    elevationMedium: 3,
    elevationLarge: 8,
  },
};

export default lightColors;
