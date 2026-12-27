import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { Avatar, Icon, PressableSurface, Text } from '@/common/components';
import type { MyProfile } from '../../types';
import { styles } from './OwnerIdentityCard.styles';

export interface OwnerIdentityCardProps {
  profile: MyProfile;
  email?: string;
  petCount: number;
  verifiedPetCount: number;
  completedMatches: number;
  onPressPets: () => void;
}

/** Owner identity (avatar, name, place, email) with the pets / matches / trust summary row. */
export function OwnerIdentityCard({
  profile,
  email,
  petCount,
  verifiedPetCount,
  completedMatches,
  onPressPets,
}: OwnerIdentityCardProps) {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const initials = profile.name
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join('');
  const hasRating = profile.ratingCount > 0;
  const area = profile.neighborhood
    ? [profile.neighborhood, profile.city].filter(Boolean).join(', ')
    : profile.addressLine || profile.city;
  const place = [area, profile.verifiedOwner ? t('profile.verifiedOwnerShort') : '']
    .filter(Boolean)
    .join(' · ');

  return (
    <View style={styles.card}>
      <View style={styles.identityRow}>
        <View style={styles.ring}>
          {/* The signed-in owner is always brand green, unlike other owners' identity colors. */}
          <Avatar initials={initials} size="lg" color={theme.colors.brand.primary} />
        </View>
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {profile.name}
            </Text>
            {profile.verifiedOwner && (
              <Icon name="shield-checkmark-outline" size={16} variant="primary" />
            )}
          </View>
          {!!place && <Text style={styles.location}>{place}</Text>}
          {!!email && <Text style={styles.email}>{email}</Text>}
        </View>
      </View>

      {!!profile.bio && <Text style={styles.bio}>{profile.bio}</Text>}

      <View style={styles.statsRow}>
        <View style={styles.statCell('first')}>
          <Text style={styles.statLabel}>{t('profile.stats.trust')}</Text>
          <View style={styles.statValueRow}>
            {hasRating && <Icon name="star" size={14} variant="accent" />}
            <Text style={styles.statValue}>{hasRating ? profile.ratingAvg.toFixed(1) : '—'}</Text>
          </View>
          <Text style={styles.statSub(false)}>
            {t('profile.statsReviews', { count: profile.ratingCount })}
          </Text>
        </View>
        <View style={styles.statCell('middle')}>
          <PressableSurface onPress={onPressPets} accessibilityRole="button">
            <Text style={styles.statLabel}>{t('profile.stats.pets')}</Text>
            <Text style={styles.statValue}>{petCount}</Text>
            <Text style={styles.statSub(true)}>
              {t('profile.statsVerified', { count: verifiedPetCount })}
            </Text>
          </PressableSurface>
        </View>
        <View style={styles.statCell('last')}>
          <Text style={styles.statLabel}>{t('profile.statsMatches')}</Text>
          <Text style={styles.statValue}>{completedMatches}</Text>
          <Text style={styles.statSub(false)}>{t('profile.stats.completed')}</Text>
        </View>
      </View>
    </View>
  );
}
