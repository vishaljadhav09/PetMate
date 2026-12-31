import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Toast from 'react-native-toast-message';
import { BottomSheet, Icon, Tag, Text, PressableSurface } from '@/common/components';
import { touchSlop } from '@/theme/metrics';
import { friendlyError } from '@/utils/friendlyError';
import { useUpdatePet } from '../../hooks/usePets';
import type { BreedingStatus, Pet } from '../../types/pet.types';
import {
  ageLabel,
  isBreedingEligible,
  minBreedingAgeMonths,
} from '../../utils/breedingEligibility';
import { CertificatePreview } from '../CertificatePreview';
import { PetAvatar } from '../PetAvatar';
import { styles } from './MyPetCard.styles';

export interface MyPetCardProps {
  pet: Pet;
  onEdit: () => void;
  onViewMatches: () => void;
}

const SEPARATOR = ' · ';
const STATUS_OPTIONS: BreedingStatus[] = ['available', 'resting', 'matched', 'not_available'];
const STATUS_LABEL_KEYS = {
  available: 'myPets.status.available',
  resting: 'myPets.status.resting',
  matched: 'myPets.status.matched',
  not_available: 'myPets.status.paused',
} as const;

/** Compact card for one of the owner's pets, with an inline status control. */
export function MyPetCard({ pet, onEdit, onViewMatches }: MyPetCardProps) {
  const { t } = useTranslation();
  const updatePet = useUpdatePet();
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isDocOpen, setIsDocOpen] = useState(false);
  const available = pet.availableForMatching;
  const status = pet.breedingStatus;
  const age = ageLabel(pet.dateOfBirth);

  const meta = [
    pet.breed,
    t(`pets.gender.${pet.gender}`),
    t('pets.age', { years: age.years, months: age.months }),
  ].join(SEPARATOR);
  const studTermsLabel =
    pet.studTerms.type === 'fixedFee' && pet.studTerms.feeAmount
      ? t('pets.feeAmount', { amount: pet.studTerms.feeAmount.toLocaleString('en-IN') })
      : t(`pets.studTerms.${pet.studTerms.type}`);
  const subMeta = [
    pet.vaccinationUpToDate ? t('pets.vaccinatedShort') : t('pets.vaccinesNeeded'),
    studTermsLabel,
    pet.pedigreeCertified ? pet.registrationNumber : undefined,
  ]
    .filter(Boolean)
    .join(SEPARATOR);

  const chooseStatus = async (next: BreedingStatus) => {
    setIsStatusOpen(false);
    if (next === status) return;
    try {
      const saved = await updatePet.mutateAsync({ id: pet.id, data: { breedingStatus: next } });
      // The database quietly keeps a pet unavailable while it is below breeding age.
      if (saved.breedingStatus !== next) {
        const months = minBreedingAgeMonths(pet.species, pet.breed);
        Toast.show({ type: 'error', text1: t('petForm.ageTooYoung', { months }) });
      }
    } catch (error) {
      Toast.show({ type: 'error', text1: friendlyError(error, t) });
    }
  };

  let docStatus = (
    <PressableSurface
      onPress={onEdit}
      accessibilityRole="button"
      hitSlop={{ left: 8, right: 8 }}
      style={styles.footerLink}
    >
      <Text style={styles.addDocText}>{t('myPets.addVetDoc')}</Text>
    </PressableSurface>
  );
  if (pet.certificatePath) {
    docStatus = (
      <PressableSurface
        onPress={() => setIsDocOpen((current) => !current)}
        accessibilityRole="button"
        accessibilityState={{ expanded: isDocOpen }}
        hitSlop={{ left: 8, right: 8 }}
        style={styles.footerLink}
      >
        <View style={styles.docRow}>
          <Icon name="document-text-outline" size={12} variant="primary" />
          <Text style={styles.docText} numberOfLines={1}>
            {pet.verified ? t('myPets.vetDocVerified') : t('myPets.docUploaded')}
          </Text>
          <Icon name={isDocOpen ? 'chevron-up' : 'chevron-down'} size={12} variant="primary" />
        </View>
      </PressableSurface>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.mainRow}>
        <PetAvatar
          petId={pet.id}
          species={pet.species}
          breed={pet.breed}
          size="md"
          photoUrl={pet.photos[0]}
        />
        <View style={styles.info}>
          <View style={styles.topRow}>
            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={1}>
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
            <PressableSurface
              onPress={() => setIsStatusOpen(true)}
              hitSlop={touchSlop(28)}
              style={styles.statusChip(status)}
              accessibilityRole="button"
              accessibilityLabel={`${t('myPets.statusTitle', { name: pet.name })}: ${t(STATUS_LABEL_KEYS[status])}`}
            >
              <Text style={styles.statusText(status)}>{t(STATUS_LABEL_KEYS[status])}</Text>
              <Icon name="chevron-down" size={12} variant={available ? 'primary' : 'tertiary'} />
            </PressableSurface>
          </View>
          <Text style={styles.meta} numberOfLines={1}>
            {meta}
          </Text>
          <Text style={styles.subMeta} numberOfLines={1}>
            {subMeta}
          </Text>
        </View>
      </View>

      {(!isBreedingEligible(pet) || !pet.approved || pet.hidden) && (
        <View style={styles.tags}>
          {!isBreedingEligible(pet) && <Tag label={t('pets.breedingIneligible')} tone="error" />}
          {!pet.approved && <Tag label={t('pets.pendingApproval')} tone="warning" />}
          {pet.hidden && <Tag label={t('pets.hiddenListing')} tone="error" />}
        </View>
      )}

      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <PressableSurface
            onPress={onEdit}
            accessibilityRole="button"
            hitSlop={{ left: 8, right: 8 }}
            style={styles.footerLink}
          >
            <Text style={styles.editLink}>{t('myPets.editProfile')}</Text>
          </PressableSurface>
          <Text style={styles.dot}>·</Text>
          {docStatus}
        </View>
        {available ? (
          <PressableSurface
            onPress={onViewMatches}
            hitSlop={{ left: 12, right: 8 }}
            style={styles.matches}
            accessibilityRole="button"
          >
            <Icon name="compass-outline" size={13} variant="primary" />
            <Text style={styles.matchesText}>{t('myPets.matches')}</Text>
            <Icon name="arrow-up-outline" size={13} variant="primary" />
          </PressableSurface>
        ) : (
          <Text style={styles.hidden}>{t('myPets.hidden')}</Text>
        )}
      </View>

      {!!pet.certificatePath && isDocOpen && (
        <CertificatePreview path={pet.certificatePath} verified={pet.verified} />
      )}

      <BottomSheet
        visible={isStatusOpen}
        onDismiss={() => setIsStatusOpen(false)}
        title={t('myPets.statusTitle', { name: pet.name })}
        variant="picker"
        surface
      >
        {STATUS_OPTIONS.map((option) => {
          const selected = option === status;
          return (
            <PressableSurface
              key={option}
              onPress={() => chooseStatus(option)}
              style={styles.option(selected)}
              accessibilityRole="radio"
              accessibilityState={{ selected, checked: selected }}
            >
              <Text style={styles.optionLabel(selected)}>{t(STATUS_LABEL_KEYS[option])}</Text>
              {selected && <Icon name="checkmark" size={16} variant="primary" />}
            </PressableSurface>
          );
        })}
      </BottomSheet>
    </View>
  );
}
