import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

export interface EnterViewProps {
  /** `fade` for a backdrop, `slide` for a sheet that rises from the bottom of the window. */
  from: 'fade' | 'slide';
  /** Milliseconds. */
  duration: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/**
 * Plays an entrance once, on mount. Use it for anything inside a `Modal` or a sheet route instead
 * of Reanimated's `entering` prop.
 *
 * `entering={SlideInDown}` animates the view's layout position towards the value it had when it
 * was inserted. Android resizes a modal just after showing it, so the view stayed at the outdated
 * position while presses were checked against the new one, and most of a button ignored taps.
 * A transform always ends at zero, wherever the layout has moved to in the meantime.
 */
export function EnterView({ from, duration, style, children }: EnterViewProps) {
  const { height } = useWindowDimensions();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, { duration });
  }, [progress, duration]);

  const enterStyle = useAnimatedStyle<ViewStyle>(() =>
    from === 'fade'
      ? { opacity: progress.value }
      : { transform: [{ translateY: (1 - progress.value) * height }] }
  );

  return <Animated.View style={[style, enterStyle]}>{children}</Animated.View>;
}
