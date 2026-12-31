import { withUnistyles } from 'react-native-unistyles';
import { UniIonicons } from '@/common/components/uni';
import type { IconProps } from './Icon.types';
import { hasLineIcon, LineIcon } from './LineIcon';

const UniLineIcon = withUnistyles(LineIcon);

/**
 * Renders an Ionicons vector icon with theme-aware color and sizing.
 *
 * @example
 * ```tsx
 * <Icon name="checkmark-circle" variant="accent" sizeVariant="lg" />
 * ```
 */
export function Icon({
  name,
  variant = 'primary',
  size = 24,
  sizeVariant,
  color,
  destructive,
  accessibilityLabel,
}: IconProps) {
  const Glyph = hasLineIcon(name) ? UniLineIcon : UniIonicons;

  return (
    <Glyph
      name={name}
      size={size}
      // Without a label the icon only decorates the text next to it, so screen readers skip it.
      aria-hidden={!accessibilityLabel}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
      accessibilityLabel={accessibilityLabel}
      uniProps={(theme) => ({
        color: destructive ? theme.colors.state.error : (color ?? theme.colors.icon[variant]),
        ...(sizeVariant !== undefined && { size: theme.metrics.iconSize[sizeVariant] }),
      })}
    />
  );
}
