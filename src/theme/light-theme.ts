import type { ThemeColors } from './types';

/**
 * Light PetMate theme (Biota palette): deep forest and olive greens on warm
 * cream, with marigold as the accent, dusty blue for info and coral for the
 * favorite heart.
 */
export const lightColors: ThemeColors = {
  mode: 'light',

  avatar: ['#4F6244', '#E9605A', '#F1AC45', '#3B4C39', '#88ADC0', '#8C5A3C'],

  brand: {
    primary: '#4F6244',
    secondary: '#3B4C39',
    tertiary: '#F1AC45',
    primaryVariant: '#3B4C39',
    secondaryVariant: '#C9D3BE',
  },

  background: {
    app: '#F8F3EB',
    surface: '#FFFFFF',
    surfaceAlt: '#F4EADE',
    chip: '#EDE3D3',
    section: '#E6EADF',
    elevated: '#FFFFFF',
    input: '#FFFFFF',
    disabled: '#E8DFCF',
    modal: '#F8F3EB',
    tabBar: 'rgba(248, 243, 235, 0.92)',
  },

  text: {
    primary: '#26302A',
    secondary: '#5A6652',
    tertiary: '#8A9284',
    muted: '#5F6B5E',
    inverse: '#FFFFFF',
    accent: '#B07A1F',
    link: '#3B4C39',
    linkHover: '#4F6244',
  },

  border: {
    default: '#E8DFCF',
    subtle: '#F0E8DA',
    strong: '#D7CBB5',
    focus: '#4F6244',
    disabled: '#E8DFCF',
  },

  icon: {
    primary: '#4F6244',
    secondary: '#3B4C39',
    tertiary: '#8A9284',
    muted: '#D7CBB5',
    inverse: '#FFFFFF',
    accent: '#F1AC45',
    heart: '#E9605A',
  },

  state: {
    success: '#4F6244',
    successBg: '#E6EADF',
    warning: '#B07A1F',
    warningBg: '#FBEBCF',
    error: '#CF463F',
    errorBg: '#FCE6E4',
    info: '#4F7D92',
    infoBg: '#E4EFF4',
    mutedBg: '#EDE3D3',
    disabled: '#D7CBB5',
  },

  overlay: {
    modal: 'rgba(38, 48, 42, 0.42)',
    pressed: 'rgba(79, 98, 68, 0.12)',
    hover: 'rgba(79, 98, 68, 0.08)',
    focus: 'rgba(79, 98, 68, 0.15)',
    ripple: 'rgba(255, 255, 255, 0.25)',
    shadow: 'rgba(38, 48, 42, 0.1)',
  },

  gradient: {
    primary: ['#3B4C39', '#4F6244'],
    secondary: ['#4F6244', '#7A8F6C'],
    accent: ['#3B4C39', '#F1AC45'],
    success: ['#4F6244', '#7A8F6C'],
    highlight: ['#F4EADE', '#F1AC45'],
  },

  shadow: {
    color: 'rgba(38, 48, 42, 0.18)',
    elevation: 3,
    elevationSmall: 1,
    elevationMedium: 3,
    elevationLarge: 8,
  },
};

export default lightColors;
