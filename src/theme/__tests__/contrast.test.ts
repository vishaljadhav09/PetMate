import { darkColors } from '../dark-theme';
import { lightColors } from '../light-theme';
import type { ThemeColors } from '../types';

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(foreground: string, background: string): number {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

describe.each([
  ['light', lightColors],
  ['dark', darkColors],
] as const)('%s theme contrast', (_mode, colors: ThemeColors) => {
  it('keeps readable text above WCAG AA contrast on app and surface backgrounds', () => {
    for (const foreground of [colors.text.primary, colors.text.secondary, colors.text.muted]) {
      expect(contrastRatio(foreground, colors.background.app)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(foreground, colors.background.surface)).toBeGreaterThanOrEqual(4.5);
    }
  });

  // BUG-013
  it('keeps subtle text above WCAG AA contrast on every surface it sits on', () => {
    for (const background of [colors.background.app, colors.background.surface]) {
      expect(contrastRatio(colors.text.subtle, background)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keeps inverse button labels readable on primary and secondary brand colors', () => {
    expect(contrastRatio(colors.text.inverse, colors.brand.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.text.inverse, colors.brand.secondary)).toBeGreaterThanOrEqual(4.5);
  });

  // BUG-036
  it('keeps notice text above WCAG AA contrast on its tint', () => {
    const { state } = colors;
    const pairs = [
      [state.warning, state.warningBg],
      [state.error, state.errorBg],
      [state.success, state.successBg],
    ];
    // Dark mode uses see-through tints; the browser scan checks those.
    for (const [text, tint] of pairs.filter(([, background]) => background.startsWith('#'))) {
      expect(contrastRatio(text, tint)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
