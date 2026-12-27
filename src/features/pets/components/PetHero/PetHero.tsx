import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { StyleSheet as RNStyleSheet, View } from 'react-native';
import { Icon, Text } from '@/common/components';
import { UniLinearGradient } from '@/common/components/uni';
import { SPECIES_EMOJI } from '../../constants/species';
import type { Pet } from '../../types';
import { ageLabel } from '../../utils/breedingEligibility';
import { PetPortrait } from '../PetAvatar/PetPortrait';
import { PORTRAIT_TINTS, portraitVariantFor } from '../PetAvatar/petPortraitVariant';
import { HERO_HEIGHT, HERO_HEIGHT_COMPACT, styles } from './PetHero.styles';

export interface PetHeroProps {
  pet: Pet;
  /** Distance from the user. Hidden when unknown. */
  distanceKm?: number;
  /** Shorter version, used while a form is open below. */
  compact?: boolean;
}

const SEPARATOR = '  ·  ';
/** Faces sit above the middle in most portrait photos. */
const PHOTO_POSITION = { left: '50%', top: '30%' } as const;
/** The scrim starts below the top of the photo and is darkest behind the caption. */
const SCRIM_LOCATIONS = [0.3, 1] as const;

/** Full-width pet photo with the name, facts, distance and stud terms over a dark scrim. */
export function PetHero({ pet, distanceKm, compact = false }: PetHeroProps) {
  const { t } = useTranslation();
  const height = compact ? HERO_HEIGHT_COMPACT : HERO_HEIGHT;
  const variant = portraitVariantFor(pet.species, pet.breed, pet.id);
  const photoUrl = pet.photos[0];
  const age = ageLabel(pet.dateOfBirth);
  const meta = [
    pet.breed,
    t(`pets.gender.${pet.gender}`),
    t('pets.age', { years: age.years, months: age.months }),
  ];
  const studTermsLabel =
    pet.studTerms.type === 'fixedFee'
      ? t('petDetail.studFee', {
          amount: (pet.studTerms.feeAmount ?? 0).toLocaleString('en-IN'),
        })
      : t(`pets.studTerms.${pet.studTerms.type}`);

  let artwork = <Text style={styles.emoji}>{SPECIES_EMOJI[pet.species]}</Text>;
  if (photoUrl) {
    artwork = (
      <Image
        source={{ uri: photoUrl }}
        style={RNStyleSheet.absoluteFill}
        contentFit="cover"
        contentPosition={PHOTO_POSITION}
        accessibilityLabel={pet.name}
      />
    );
  } else if (pet.species === 'dog' || pet.species === 'cat') {
    artwork = <PetPortrait variant={variant} size={height} />;
  }

  return (
    <View style={styles.container(height, PORTRAIT_TINTS[variant])}>
      {artwork}
      <UniLinearGradient
        style={RNStyleSheet.absoluteFill}
        locations={SCRIM_LOCATIONS}
        uniProps={(theme) => ({ colors: theme.colors.gradient.imageScrim })}
      />
      <View style={styles.caption}>
        <View style={styles.main}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1} accessibilityRole="header">
              {pet.name}
            </Text>
            {pet.verified && (
              <Icon
                name="shield-checkmark-outline"
                size={17}
                variant="onImageVerified"
                accessibilityLabel={t('pets.verifiedPet')}
              />
            )}
          </View>
          <Text style={styles.meta} numberOfLines={2}>
            {meta.join(SEPARATOR)}
          </Text>
        </View>
        <View style={styles.trailing}>
          {distanceKm !== undefined && (
            <Text style={styles.distance}>{`${distanceKm.toFixed(1)} km`}</Text>
          )}
          <Text style={styles.meta} numberOfLines={1}>
            {studTermsLabel}
          </Text>
        </View>
      </View>
    </View>
  );
}
