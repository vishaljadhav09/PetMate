import { createElement } from 'react';
import type { ComponentType } from 'react';
import { StyleSheet as RNStyleSheet } from 'react-native';

/**
 * Stand-in for `react-native-unistyles` in Jest. The library's own mock cannot be compiled with
 * NativeWind's JSX transform. Styles resolve against the first registered theme (light).
 */
type Theme = object;
type StyleFactory = (theme: Theme, runtime: object) => object;

let themes: Record<string, Theme> = {};
const currentTheme = () => Object.values(themes)[0] ?? {};

const miniRuntime = {
  insets: { top: 0, left: 0, right: 0, bottom: 0, ime: 0 },
  screen: { width: 390, height: 844 },
  fontScale: 1,
  pixelRatio: 1,
  rtl: false,
};

export const UnistylesRuntime = { ...miniRuntime, themeName: undefined, setTheme: () => undefined };

export const useUnistyles = () => ({ theme: currentTheme(), rt: UnistylesRuntime });

export const StyleSheet = {
  absoluteFill: RNStyleSheet.absoluteFill,
  absoluteFillObject: RNStyleSheet.absoluteFillObject,
  hairlineWidth: 1,
  flatten: RNStyleSheet.flatten,
  compose: RNStyleSheet.compose,
  configure: (config: { themes?: Record<string, Theme> }) => {
    themes = config.themes ?? {};
  },
  create: (styles: object | StyleFactory) => ({
    ...(typeof styles === 'function'
      ? (styles as StyleFactory)(currentTheme(), miniRuntime)
      : styles),
    useVariants: () => undefined,
  }),
};

type UniProps = (theme: Theme, runtime: object) => object;

export function withUnistyles(Component: ComponentType<object>, mapper?: UniProps) {
  return function UniComponent({ uniProps, ...props }: { uniProps?: UniProps }) {
    return createElement(Component, {
      ...mapper?.(currentTheme(), miniRuntime),
      ...uniProps?.(currentTheme(), miniRuntime),
      ...props,
    });
  };
}
