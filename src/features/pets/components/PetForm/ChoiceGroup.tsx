import { View } from 'react-native';
import { Text, PressableSurface } from '@/common/components';
import { styles } from './PetForm.styles';

export interface ChoiceGroupProps<T extends string> {
  label: string;
  value: T;
  options: { label: string; value: T }[];
  columns: 2 | 3;
  onChange: (value: T) => void;
  error?: string;
}

/** A short list of choices shown all at once as tappable tiles. */
export function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  columns,
  onChange,
  error,
}: ChoiceGroupProps<T>) {
  return (
    <View style={styles.choiceBlock}>
      <Text style={styles.choiceLabel}>{label}</Text>
      <View style={styles.choices} accessibilityRole="radiogroup">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <View key={option.value} style={styles.choiceCell(columns)}>
              <PressableSurface
                onPress={() => onChange(option.value)}
                hitSlop={{ top: 4, bottom: 4 }}
                style={[styles.choice, selected && styles.choiceSelected]}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
              >
                <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>
                  {option.label}
                </Text>
              </PressableSurface>
            </View>
          );
        })}
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}
