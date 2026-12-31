import { Image } from 'expo-image';
import { View } from 'react-native';
import { Icon } from '@/common/components/Icon';
import { Text } from '@/common/components/Text';
import { styles } from './Avatar.styles';
import { AVATAR_FONT_SIZES, AVATAR_SIZES } from './Avatar.types';
import type { AvatarProps } from './Avatar.types';

/**
 * Displays a user avatar as an image, initials, custom icon, or default person icon.
 *
 * @example
 * ```tsx
 * <Avatar source={{ uri: 'https://example.com/photo.jpg' }} size="lg" />
 * <Avatar initials="JD" size="md" />
 * ```
 */
export function Avatar({
  source,
  initials,
  icon,
  size = 'md',
  color,
  accessibilityLabel,
}: AvatarProps) {
  const dimension = AVATAR_SIZES[size];
  const fontSize = AVATAR_FONT_SIZES[size];
  styles.useVariants({ size });
  const containerStyle = color ? [styles.container, { backgroundColor: color }] : styles.container;

  if (source) {
    return (
      <Image
        source={source}
        style={styles.container}
        contentFit="cover"
        accessibilityRole={accessibilityLabel ? 'image' : undefined}
        accessibilityLabel={accessibilityLabel}
      />
    );
  }

  if (initials) {
    return (
      <View
        style={containerStyle}
        accessibilityRole={accessibilityLabel ? 'image' : undefined}
        accessibilityLabel={accessibilityLabel}
      >
        <Text style={[styles.initials, { fontSize }]}>{initials.slice(0, 2).toUpperCase()}</Text>
      </View>
    );
  }

  if (icon) {
    return (
      <View
        style={containerStyle}
        accessibilityRole={accessibilityLabel ? 'image' : undefined}
        accessibilityLabel={accessibilityLabel}
      >
        {icon}
      </View>
    );
  }

  return (
    <View
      style={containerStyle}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
      accessibilityLabel={accessibilityLabel}
    >
      <Icon name="person" variant="inverse" size={dimension * 0.5} />
    </View>
  );
}
