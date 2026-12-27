import type { InputProps } from '@/common/components/Input';

/** Props for the {@link DateInput} component. `value` is `YYYY-MM-DD`. */
export interface DateInputProps extends Omit<
  InputProps,
  'keyboardType' | 'maxLength' | 'rightIcon'
> {
  /** Earliest day the calendar offers, `YYYY-MM-DD`. */
  minDate?: string;
  /** Latest day the calendar offers, `YYYY-MM-DD`. */
  maxDate?: string;
}
