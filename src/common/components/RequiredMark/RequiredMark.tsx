import { Text } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

/**
 * The "*" after the label of a required field. Nest it inside the label's `Text` so it takes the
 * label's size. Screen readers skip it: the field itself announces that it is required.
 */
export function RequiredMark() {
  return (
    <Text style={styles.mark} accessibilityElementsHidden importantForAccessibility="no">
      {' *'}
    </Text>
  );
}

const styles = StyleSheet.create((theme) => ({
  mark: {
    color: theme.colors.state.error,
  },
}));
