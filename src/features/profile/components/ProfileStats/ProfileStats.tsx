import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Card, Text } from '@/common/components';
import { styles } from './ProfileStats.styles';

export interface ProfileStatsProps {
  petCount: number;
  completedMatches: number;
  ratingAverage: number;
  ratingCount: number;
}

interface StatProps {
  value: string;
  label: string;
}

function Stat({ value, label }: StatProps) {
  return (
    <View style={styles.stat}>
      <Text variant="title">{value}</Text>
      <Text variant="caption" color="secondary">
        {label}
      </Text>
    </View>
  );
}

/** Three headline numbers under the owner card: pets listed, completed matches, trust rating. */
export function ProfileStats({
  petCount,
  completedMatches,
  ratingAverage,
  ratingCount,
}: ProfileStatsProps) {
  const { t } = useTranslation();

  return (
    <Card variant="surface">
      <View style={styles.row}>
        <Stat value={String(petCount)} label={t('profile.stats.pets')} />
        <Stat value={String(completedMatches)} label={t('profile.stats.completed')} />
        <Stat
          value={ratingCount > 0 ? `★ ${ratingAverage.toFixed(1)}` : '—'}
          label={t('profile.stats.trust')}
        />
      </View>
    </Card>
  );
}
