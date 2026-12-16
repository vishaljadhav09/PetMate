export interface BrandColors {
  primary: string;
  secondary: string;
  tertiary: string;
  primaryVariant: string;
  secondaryVariant: string;
}

export interface BackgroundColors {
  app: string;
  surface: string;
  surfaceAlt: string;
  /** Quiet chip/track fill behind selectable pills (the prototype's `--chip`). */
  chip: string;
  section: string;
  elevated: string;
  input: string;
  disabled: string;
  modal: string;
  /** Translucent bar behind the bottom tabs, so scrolled content shows faintly through. */
  tabBar: string;
}

export interface TextColors {
  primary: string;
  secondary: string;
  tertiary: string;
  muted: string;
  inverse: string;
  accent: string;
  link: string;
  linkHover: string;
}

export interface BorderColors {
  default: string;
  subtle: string;
  strong: string;
  focus: string;
  disabled: string;
}

export interface IconColors {
  primary: string;
  secondary: string;
  tertiary: string;
  muted: string;
  inverse: string;
  accent: string;
  /** Filled favorite heart (the prototype's `--heart`); not an error color. */
  heart: string;
}

export interface StateColors {
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  error: string;
  errorBg: string;
  info: string;
  infoBg: string;
  /** Quiet pill background for settled states (e.g. a declined request). */
  mutedBg: string;
  disabled: string;
}

export interface OverlayColors {
  modal: string;
  pressed: string;
  hover: string;
  focus: string;
  ripple: string;
  shadow: string;
}

export interface GradientColors {
  primary: [string, string];
  secondary: [string, string];
  accent: [string, string];
  success: [string, string];
  highlight: [string, string];
}

export interface ShadowConfig {
  color: string;
  elevation: number;
  elevationSmall: number;
  elevationMedium: number;
  elevationLarge: number;
}

/** Fixed set of backgrounds used to give each owner/pet a stable identity color. */
export type AvatarPalette = readonly string[];

export interface ThemeColors {
  mode: 'light' | 'dark';
  avatar: AvatarPalette;
  brand: BrandColors;
  background: BackgroundColors;
  text: TextColors;
  border: BorderColors;
  icon: IconColors;
  state: StateColors;
  overlay: OverlayColors;
  gradient: GradientColors;
  shadow: ShadowConfig;
}
