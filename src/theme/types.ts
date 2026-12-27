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
  /** Lightest caption text in the design (meta lines, hints). Below AA on white. */
  subtle: string;
  inverse: string;
  accent: string;
  link: string;
  linkHover: string;
  /** Text on top of a photo, in both themes. */
  onImage: string;
}

export interface BorderColors {
  default: string;
  subtle: string;
  strong: string;
  /** Form field outline. */
  input: string;
  /** The dot between facts. */
  dot: string;
  /** Rules between rows of a grouped list inside a card. */
  divider: string;
  /** Outline of the report panel. */
  danger: string;
  focus: string;
  disabled: string;
}

export interface IconColors {
  primary: string;
  secondary: string;
  tertiary: string;
  /** Lightest glyphs: search, inactive tabs, unsaved heart. */
  subtle: string;
  muted: string;
  inverse: string;
  accent: string;
  /** Filled favorite heart (the prototype's `--heart`); not an error color. */
  heart: string;
  /** Glyphs on top of a photo. Photos don't change with the theme, so neither do these. */
  onImage: string;
  onImageHeart: string;
  onImageVerified: string;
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
  /** "Paused" status chip. */
  paused: string;
  pausedBg: string;
  /** "Resting" status chip. */
  resting: string;
  restingBg: string;
  /** "Matched" status chip. */
  matched: string;
  matchedBg: string;
  /** Quiet fill behind Decline. */
  declineBg: string;
  disabled: string;
}

export interface OverlayColors {
  modal: string;
  pressed: string;
  hover: string;
  focus: string;
  ripple: string;
  shadow: string;
  /** Fill behind buttons and pills that sit on a photo. */
  imageControl: string;
  /** Sheet handle on a photo. */
  imageHandle: string;
}

export interface GradientColors {
  primary: [string, string];
  secondary: [string, string];
  accent: [string, string];
  success: [string, string];
  highlight: [string, string];
  /** Darkens the bottom of a photo so white text stays readable. */
  imageScrim: [string, string];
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
