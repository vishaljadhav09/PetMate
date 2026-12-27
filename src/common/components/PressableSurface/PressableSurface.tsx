import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import type { PressableProps, StyleProp, ViewStyle } from 'react-native';

export interface PressableSurfaceProps extends Omit<PressableProps, 'style' | 'children'> {
  /** Unistyles styles for the visible surface (background, border, radius, padding, layout). */
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/**
 * Pressable whose look lives on an inner `View`. Unistyles styles passed straight to
 * `Pressable style` are dropped on device (with NativeWind's JSX runtime), whereas styles on
 * a `View` always apply, so every styled tappable surface should use this component.
 */
export function PressableSurface({ style, children, ...rest }: PressableSurfaceProps) {
  return (
    <Pressable {...rest}>
      <View style={style}>{children}</View>
    </Pressable>
  );
}
