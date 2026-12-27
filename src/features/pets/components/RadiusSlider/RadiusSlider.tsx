import { useMemo, useRef, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { PanResponder, View } from 'react-native';
import { styles, THUMB_SIZE } from './RadiusSlider.styles';

export interface RadiusSliderProps {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  accessibilityLabel: string;
}

/** Whole-number slider; drag or tap anywhere on the track. */
export function RadiusSlider({ value, min, max, onChange, accessibilityLabel }: RadiusSliderProps) {
  const [width, setWidth] = useState(0);
  const latest = useRef({ width, min, max, onChange });
  latest.current = { width, min, max, onChange };

  const panResponder = useMemo(() => {
    const update = (x: number) => {
      const { width: trackWidth, min: low, max: high, onChange: emit } = latest.current;
      if (trackWidth <= 0) return;
      const fraction = Math.min(1, Math.max(0, x / trackWidth));
      emit(Math.round(low + fraction * (high - low)));
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (event) => update(event.nativeEvent.locationX),
      onPanResponderMove: (event) => update(event.nativeEvent.locationX),
    });
  }, []);

  const fraction = (Math.min(max, Math.max(min, value)) - min) / (max - min);
  const thumbLeft = fraction * Math.max(0, width - THUMB_SIZE);

  return (
    <View
      style={styles.touch}
      onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min, max, now: value }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) =>
        onChange(
          Math.min(
            max,
            Math.max(min, value + (event.nativeEvent.actionName === 'increment' ? 1 : -1))
          )
        )
      }
      {...panResponder.panHandlers}
    >
      <View style={styles.track} pointerEvents="none">
        <View style={styles.fill(fraction)} />
      </View>
      <View style={styles.thumb(thumbLeft)} pointerEvents="none" />
    </View>
  );
}
