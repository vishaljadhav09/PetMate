import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Toast from 'react-native-toast-message';
import { Button, Card, Icon, PressableSurface, Text } from '@/common/components';
import { useFavoritePetIds, useToggleFavorite } from '../../hooks/useFavorites';
import { usePetOwner } from '../../hooks/usePets';
import type { Pet } from '../../types/pet.types';
import { ageLabel } from '../../utils/breedingEligibility';
import { PetAvatar } from '../PetAvatar';
import { styles } from './PetCard.styles';

export interface PetCardProps {
  pet: Pet;
  onPress?: () => void;
}

const SEPARATOR = ' · ';

/** Summary card for a pet: avatar, serif name with verified shield, facts, owner and action. */
export function PetCard({ pet, onPress }: PetCardProps) {
  const { t } = useTranslation();
  const { data: owner } = usePetOwner(pet.ownerId);
  const { data: favoriteIds } = useFavoritePetIds();
  const toggleFavorite = useToggleFavorite();
  const isFavorite = (favoriteIds ?? []).includes(pet.id);
  const age = ageLabel(pet.dateOfBirth);
  const ownerFirstName = owner?.name.split(' ')[0];

  const meta = [
    pet.breed,
    t(`pets.gender.${pet.gender}`),
    t('pets.age', { years: age.years, months: age.months }),
  ];

  const studTermsLabel =
    pet.studTerms.type === 'fixedFee' && pet.studTerms.feeAmount
      ? t('pets.feeAmount', { amount: pet.studTerms.feeAmount.toLocaleString('en-IN') })
      : t(`pets.studTerms.${pet.studTerms.type}`);
  const facts = [
    pet.vaccinationUpToDate ? t('pets.vaccinatedShort') : t('pets.vaccinationUnclear'),
    studTermsLabel,
    pet.pedigreeCertified
      ? (pet.registrationNumber ?? t('pets.registered'))
      : t('pets.unregistered'),
  ];

  return (
    <Card
      variant="surface"
      pressable
      onPress={onPress}
      // Screen readers get the parts of the card: as one big button it would hide the heart and
      // everything but the name. "View profile" does the same as pressing the card.
      accessible={false}
      focusable={false}
      accessibilityRole={undefined}
      style={styles.card}
    >
      <View style={styles.row}>
        <PetAvatar
          petId={pet.id}
          species={pet.species}
          breed={pet.breed}
          size="lg"
          photoUrl={pet.photos[0]}
        />
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <View style={styles.nameGroup}>
              <Text numberOfLines={1} style={styles.name}>
                {pet.name}
              </Text>
              {pet.verified && (
                <Icon
                  name="shield-checkmark-outline"
                  size={14}
                  variant="primary"
                  accessibilityLabel={t('pets.verifiedPet')}
                />
              )}
            </View>
            <View style={styles.trailing}>
              {pet.distanceKm !== undefined && (
                <Text style={styles.distance}>
                  {t('pets.distanceShort', { distance: pet.distanceKm.toFixed(1) })}
                </Text>
              )}
              <PressableSurface
                onPress={() => {
                  // A promise, not `onSuccess`: this card leaves the Favorites list before saving ends.
                  toggleFavorite
                    .mutateAsync({ petId: pet.id, isFavorite })
                    .then(() =>
                      Toast.show({
                        type: 'success',
                        text1: t(isFavorite ? 'favorites.removedToast' : 'favorites.addedToast'),
                      })
                    )
                    // The query provider already shows the error.
                    .catch(() => undefined);
                }}
                style={styles.heart}
                accessibilityRole="button"
                accessibilityLabel={isFavorite ? t('favorites.remove') : t('favorites.add')}
              >
                <Icon
                  name={isFavorite ? 'heart' : 'heart-outline'}
                  size={16}
                  variant={isFavorite ? 'heart' : 'subtle'}
                />
              </PressableSurface>
            </View>
          </View>
          <Text style={styles.meta} numberOfLines={1}>
            {meta.join(SEPARATOR)}
          </Text>
          <Text style={styles.facts} numberOfLines={1}>
            {facts.join(SEPARATOR)}
          </Text>
          <View style={styles.footer}>
            <View style={styles.owner}>
              {ownerFirstName && (
                <Text style={styles.ownerName} numberOfLines={1}>
                  {ownerFirstName}
                </Text>
              )}
              {owner && owner.ratingCount > 0 && (
                <>
                  {ownerFirstName && <Text style={styles.ownerDot}>·</Text>}
                  <Icon name="star" size={12} variant="accent" />
                  <Text style={styles.rating}>{owner.ratingAverage.toFixed(1)}</Text>
                </>
              )}
            </View>
            <Button
              title={t('discover.viewProfile')}
              accessibilityLabel={`${t('discover.viewProfile')}, ${pet.name}`}
              size="sm"
              style={styles.action}
              onPress={onPress}
            />
          </View>
        </View>
      </View>
    </Card>
  );
}
