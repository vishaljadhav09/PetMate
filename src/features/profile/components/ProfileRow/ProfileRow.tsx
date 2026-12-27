import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Icon, PressableSurface, Text } from '@/common/components';
import type { IconProps } from '@/common/components';
import { styles } from './ProfileRow.styles';

export interface ProfileRowProps {
  icon: IconProps['name'];
  iconVariant?: IconProps['variant'];
  title: string;
  subtitle?: string;
  /** Green status text at the end of the row, e.g. "Verified". */
  status?: string;
  /** A control at the end of the row, such as a switch. */
  trailing?: ReactNode;
  /** Makes the row tappable and shows a chevron. */
  onPress?: () => void;
  /** Hairline above the row (every row but the first). */
  divider?: boolean;
}

/** One line of the "Trust & preferences" list: icon, title, hint and a status or chevron. */
export function ProfileRow({
  icon,
  iconVariant = 'primary',
  title,
  subtitle,
  status,
  trailing,
  onPress,
  divider = false,
}: ProfileRowProps) {
  const content = (
    <>
      <Icon name={icon} size={16} variant={iconVariant} />
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        {!!subtitle && (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>
      {!!status && <Text style={styles.status}>{status}</Text>}
      {trailing}
      {!!onPress && <Icon name="chevron-forward" size={16} variant="tertiary" />}
    </>
  );

  if (!onPress) return <View style={styles.row(divider)}>{content}</View>;
  return (
    <PressableSurface
      onPress={onPress}
      style={styles.row(divider)}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      {content}
    </PressableSurface>
  );
}
