import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View, Pressable } from 'react-native';
import { Icon } from '@/common/components/Icon';
import { RequiredMark } from '@/common/components/RequiredMark';
import { Text } from '@/common/components/Text';
import { UniTextInput } from '@/common/components/uni';
import { touchSlop } from '@/theme/metrics';
import { styles } from './Input.styles';
import type { InputProps } from './Input.types';

/**
 * A themed text input with optional label, icons, error/helper text, and password visibility toggle.
 *
 * @example
 * ```tsx
 * <Input label="Email" placeholder="you@example.com" error={errors.email} />
 * ```
 */
export function Input({
  label,
  error,
  helperText,
  disabled = false,
  required = false,
  size = 'md',
  leftIcon,
  rightIcon,
  secureTextEntry,
  style,
  ...rest
}: InputProps) {
  const { t } = useTranslation();
  const [focused, setFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  const isPassword = secureTextEntry !== undefined;
  const shouldObscure = isPassword && !passwordVisible;

  styles.useVariants({
    size,
    focused,
    error: !!error,
    disabled,
  });

  const passwordToggle = isPassword ? (
    <Pressable
      onPress={() => setPasswordVisible((prev) => !prev)}
      accessibilityRole="button"
      accessibilityLabel={t(passwordVisible ? 'common.hidePassword' : 'common.showPassword')}
      hitSlop={touchSlop(20)}
    >
      <Icon name={passwordVisible ? 'eye-off-outline' : 'eye-outline'} variant="muted" size={20} />
    </Pressable>
  ) : null;

  return (
    <View style={styles.wrapper}>
      {label && (
        <Text variant="label" style={styles.label}>
          {label}
          {required && <RequiredMark />}
        </Text>
      )}
      <View style={styles.inputContainer}>
        {leftIcon}
        <UniTextInput
          style={[styles.input, style]}
          editable={!disabled}
          secureTextEntry={shouldObscure}
          accessibilityLabel={required && label ? t('common.requiredLabel', { label }) : label}
          accessibilityState={{ disabled }}
          accessibilityHint={error ?? helperText}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          uniProps={(theme) => ({ placeholderTextColor: theme.colors.text.muted })}
          {...rest}
        />
        {passwordToggle ?? rightIcon}
      </View>
      {error && (
        <Text variant="caption" style={styles.errorText} accessibilityRole="alert">
          {error}
        </Text>
      )}
      {!error && helperText && (
        <Text variant="caption" style={styles.helperText}>
          {helperText}
        </Text>
      )}
    </View>
  );
}
