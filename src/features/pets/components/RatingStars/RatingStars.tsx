import { Pressable, Text, View } from 'react-native';
import { styles } from './RatingStars.styles';

export interface RatingStarsProps {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
}

const STAR_VALUES = [1, 2, 3, 4, 5] as const;
const STAR_GLYPH = '★';

function outOfFive(value: number): string {
  return `${value}/${STAR_VALUES.length}`;
}

/** Interactive when `onChange` is given, a read-only display otherwise. */
export function RatingStars({ value, onChange, size = 22 }: RatingStarsProps) {
  return (
    <View
      style={[styles.row, !!onChange && styles.rowInteractive]}
      accessible={!onChange}
      accessibilityRole={onChange ? 'radiogroup' : 'image'}
      accessibilityLabel={outOfFive(value)}
    >
      {STAR_VALUES.map((starValue) => {
        const star = (
          <Text
            style={[
              styles.star,
              styles.size(size),
              starValue <= Math.round(value) && styles.filled,
            ]}
          >
            {STAR_GLYPH}
          </Text>
        );

        if (!onChange) return <View key={starValue}>{star}</View>;

        return (
          <Pressable
            key={starValue}
            onPress={() => onChange(starValue)}
            accessibilityRole="radio"
            accessibilityLabel={outOfFive(starValue)}
            accessibilityState={{ checked: starValue === value }}
          >
            <View style={styles.target}>{star}</View>
          </Pressable>
        );
      })}
    </View>
  );
}
