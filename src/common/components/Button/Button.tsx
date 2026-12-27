import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Text } from '@/common/components/Text';
import { UniActivityIndicator } from '@/common/components/uni';
import { useAnimatedPress } from '@/hooks/useAnimatedPress';
import { touchSlop, vs } from '@/theme/metrics';
import { styles } from './Button.styles';
import type { ButtonProps } from './Button.types';

const SMALL_SLOP = touchSlop(vs(32));

function getSpinnerColor(
  variant: string,
  theme: {
    colors: {
      text: { inverse: string; primary: string; secondary: string };
      brand: { primary: string };
      state: { error: string };
    };
  }
) {
  if (variant === 'primary' || variant === 'accept') return theme.colors.text.inverse;
  if (variant === 'secondary' || variant === 'outline') return theme.colors.text.primary;
  if (variant === 'neutral') return theme.colors.text.secondary;
  if (variant === 'decline') return theme.colors.state.error;
  return theme.colors.brand.primary;
}

/**
 * Pressable button with multiple variants, sizes, loading state, and optional icons.
 *
 * @example
 * ```tsx
 * <Button title="Submit" variant="primary" onPress={handleSubmit} />
 * <Button title="Loading" loading />
 * ```
 */
export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  style,
  ...rest
}: ButtonProps) {
  const { animatedStyle, onPressIn, onPressOut } = useAnimatedPress();

  styles.useVariants({
    variant,
    size,
    fullWidth,
    disabled: disabled || loading,
  });

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        disabled={disabled || loading}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ disabled: disabled || loading, busy: loading }}
        hitSlop={size === 'sm' ? SMALL_SLOP : 4}
        {...rest}
      >
        <View style={[styles.container, style as object]}>
          {loading ? (
            <UniActivityIndicator
              uniProps={(theme) => ({
                color: getSpinnerColor(variant, theme),
              })}
            />
          ) : (
            <>
              {leftIcon}
              <Text style={styles.label}>{title}</Text>
              {rightIcon}
            </>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}
