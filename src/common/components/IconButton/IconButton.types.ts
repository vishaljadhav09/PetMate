import type { IconProps } from '@/common/components/Icon';

/** Visual style variant for the IconButton component. */
export type IconButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';

/** Size variant for the IconButton component. */
export type IconButtonSize = 'sm' | 'md' | 'lg';

/** Props for the {@link IconButton} component. */
export interface IconButtonProps {
  /** Ionicons icon name to display. */
  icon: IconProps['name'];
  /** Visual style variant. Defaults to `'ghost'`. */
  variant?: IconButtonVariant;
  /** Size of the button. Defaults to `'md'`. */
  size?: IconButtonSize;
  /** Semantic icon color that overrides the variant's default (e.g. `'heart'` for a saved favorite). */
  iconColor?: IconProps['variant'];
  /** Whether the button is disabled. Defaults to `false`. */
  disabled?: boolean;
  /** Whether to show a loading indicator instead of the icon. Defaults to `false`. */
  loading?: boolean;
  /** Callback invoked when the button is pressed. */
  onPress?: () => void;
  /** Required accessibility label for screen readers. */
  accessibilityLabel: string;
}
