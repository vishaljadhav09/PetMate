import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Icon, Text } from '@/common/components';
import type { PetOwner } from '../../types';
import { styles } from './PetOwnerCard.styles';

export interface PetOwnerCardProps {
  owner: PetOwner;
  /** Approximate place shown under the name, usually the pet's city. */
  city?: string;
}

/** No phone number here by design — it's only revealed once a match request is accepted. */
export function PetOwnerCard({ owner, city }: PetOwnerCardProps) {
  const { t } = useTranslation();
  const place = owner.neighborhood
    ? [owner.neighborhood, owner.city].filter(Boolean).join(', ')
    : city || owner.city;

  return (
    <View style={styles.card}>
      <View style={styles.nameLine}>
        <Text style={styles.name} numberOfLines={1}>
          {owner.name}
        </Text>
        {owner.verifiedOwner && (
          <View style={styles.verified}>
            <Icon name="shield-checkmark-outline" size={11} variant="primary" />
            <Text style={styles.verifiedLabel}>{t('petDetail.verifiedOwner')}</Text>
          </View>
        )}
      </View>
      <View style={styles.line}>
        {!!place && (
          <>
            <Icon name="location-outline" size={12} variant="subtle" />
            <Text style={styles.place} numberOfLines={1}>
              {place}
            </Text>
          </>
        )}
        {owner.ratingCount > 0 ? (
          <>
            {!!place && <Text style={styles.dot}>·</Text>}
            <Icon name="star" size={12} variant="accent" />
            <Text style={styles.rating}>
              {t('petDetail.ratingShort', {
                average: owner.ratingAverage.toFixed(1),
                count: owner.ratingCount,
              })}
            </Text>
          </>
        ) : (
          <Text style={styles.place}>{t('petDetail.noRatingsYet')}</Text>
        )}
      </View>
    </View>
  );
}
