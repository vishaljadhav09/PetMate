import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard, Pressable } from 'react-native';
import { BottomSheet } from '@/common/components/BottomSheet';
import { Icon } from '@/common/components/Icon';
import { Input } from '@/common/components/Input';
import { touchSlop } from '@/theme/metrics';
import { maskDate } from '@/utils/dateInput';
import { Calendar } from './Calendar';
import type { DateInputProps } from './DateInput.types';

/**
 * A date field that can be typed (dashes are added automatically) or picked from a calendar.
 *
 * @example
 * ```tsx
 * <DateInput label="Date of birth" value={dob} onChangeText={setDob} maxDate={todayIso()} />
 * ```
 */
export function DateInput({
  value = '',
  onChangeText,
  onBlur,
  minDate,
  maxDate,
  label,
  disabled = false,
  placeholder,
  ...rest
}: DateInputProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const handleOpen = () => {
    Keyboard.dismiss();
    setOpen(true);
  };

  const handleSelect = (next: string) => {
    setOpen(false);
    onChangeText?.(next);
  };

  return (
    <>
      <Input
        {...rest}
        label={label}
        value={value}
        onBlur={onBlur}
        disabled={disabled}
        onChangeText={(text) => onChangeText?.(maskDate(text, value))}
        placeholder={placeholder ?? t('datePicker.placeholder')}
        keyboardType="number-pad"
        rightIcon={
          <Pressable
            onPress={handleOpen}
            disabled={disabled}
            hitSlop={touchSlop(18)}
            accessibilityRole="button"
            accessibilityLabel={t('datePicker.open', { label: label ?? '' })}
          >
            <Icon name="calendar-outline" size={18} variant="primary" />
          </Pressable>
        }
      />
      <BottomSheet visible={open} variant="picker" title={label} onDismiss={() => setOpen(false)}>
        <Calendar value={value} minDate={minDate} maxDate={maxDate} onSelect={handleSelect} />
      </BottomSheet>
    </>
  );
}
