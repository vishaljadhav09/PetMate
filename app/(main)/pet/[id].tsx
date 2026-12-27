import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import {
  Button,
  Icon,
  Loading,
  Notice,
  SheetFrame,
  Text,
  PressableSurface,
} from '@/common/components';
import { CertificatePreview } from '@/features/pets/components/CertificatePreview';
import { PetAvatar } from '@/features/pets/components/PetAvatar';
import { PetOwnerCard } from '@/features/pets/components/PetOwnerCard';
import { ReportPetCard } from '@/features/pets/components/ReportPetCard';
import { SendMatchRequestForm } from '@/features/pets/components/SendMatchRequestForm';
import { useFavoritePetIds, useToggleFavorite } from '@/features/pets/hooks/useFavorites';
import { useMatchRequests } from '@/features/pets/hooks/useMatchRequests';
import { useMyPets, usePet, usePetOwner } from '@/features/pets/hooks/usePets';
import { ageLabel, isBreedingEligible } from '@/features/pets/utils/breedingEligibility';
import { getMatchIncompatibilityReason } from '@/features/pets/utils/matchCompatibility';
import { useAuthStore } from '@/providers/auth/authStore';
import { hs, rf, vs } from '@/theme/metrics';
import { formatMonthYear } from '@/utils/formatDate';

interface FactProps {
  label: string;
  value: string;
  tone?: 'default' | 'success' | 'error';
  /** Half-width cell for the wrapping two-column grid, with a lighter value. */
  half?: boolean;
}

function Fact({ label, value, tone = 'default', half = false }: FactProps) {
  return (
    <View style={[styles.fact, half && styles.factHalf]}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text
        style={[
          styles.factValue,
          half && styles.factValueGrid,
          tone === 'success' && styles.factSuccess,
          tone === 'error' && styles.factError,
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

export default function PetDetailScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { id, senderPetId } = useLocalSearchParams<{ id: string; senderPetId?: string }>();
  const { data: pet, isLoading: isPetLoading } = usePet(id);
  const userId = useAuthStore((s) => s.user?.id);
  const ownerId = pet?.ownerId ?? '';
  const { data: owner } = usePetOwner(ownerId);
  const { data: myPets } = useMyPets();
  const { data: favoriteIds } = useFavoritePetIds();
  const toggleFavorite = useToggleFavorite();
  const { data: requests } = useMatchRequests();
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);

  if (isPetLoading || !pet) {
    return (
      <SheetFrame onDismiss={() => router.back()} title={t('petDetail.title')}>
        <Loading />
      </SheetFrame>
    );
  }

  const isFavorite = (favoriteIds ?? []).includes(pet.id);
  const eligible = isBreedingEligible(pet);
  const age = ageLabel(pet.dateOfBirth);
  const ageText = t('pets.age', { years: age.years, months: age.months });
  const eligibleSenderPets = (myPets ?? []).filter(
    (candidate) => getMatchIncompatibilityReason(candidate, pet) === null
  );
  const senderPet =
    (myPets ?? []).find((candidate) => candidate.id === senderPetId) ??
    eligibleSenderPets[0] ??
    myPets?.[0];
  const incompatibilityReason = senderPet
    ? (getMatchIncompatibilityReason(senderPet, pet) ?? 'senderIneligible')
    : 'senderIneligible';

  const studTermsLabel =
    pet.studTerms.type === 'fixedFee'
      ? t('pets.feeAmount', { amount: (pet.studTerms.feeAmount ?? 0).toLocaleString('en-IN') })
      : t(`pets.studTerms.${pet.studTerms.type}`);

  const hasOwnPets = !!myPets && myPets.length > 0;
  const canSendRequest = hasOwnPets && eligible && eligibleSenderPets.length > 0;
  let blockedReason: string | null = null;
  if (!hasOwnPets) {
    blockedReason = t('petDetail.noOwnPetMessage');
  } else if (eligibleSenderPets.length === 0) {
    blockedReason = t(`pets.matchIncompatibility.${incompatibilityReason}`);
  }

  const alreadyRequested = (requests ?? []).some(
    (request) =>
      request.status === 'new' &&
      request.senderPetId === senderPet?.id &&
      request.recipientPetId === pet.id
  );
  const ownerFirstName = owner?.name.split(' ')[0] ?? '';

  const requestTitle = senderPet
    ? t('petDetail.requestMatchFor', { name: senderPet.name })
    : t('petDetail.sendRequestAction');

  let footer = (
    <Button
      title={hasOwnPets ? requestTitle : t('myPets.addPet')}
      size="lg"
      fullWidth
      disabled={hasOwnPets && !canSendRequest}
      onPress={() => (hasOwnPets ? setIsRequestOpen(true) : router.push('/pet/new'))}
    />
  );
  if (alreadyRequested) {
    footer = (
      <View style={styles.sent}>
        <Icon name="checkmark-circle-outline" size={16} variant="primary" />
        <Text style={styles.sentText}>{t('petDetail.requestSentSuccess')}</Text>
      </View>
    );
  } else if (isRequestOpen) {
    footer = (
      <View style={styles.hint}>
        <Icon name="warning-outline" size={14} variant="accent" />
        <Text style={styles.hintText}>
          {t('petDetail.phoneSharedIf', { name: ownerFirstName })}
        </Text>
      </View>
    );
  }

  return (
    <SheetFrame
      onDismiss={() => router.back()}
      headerStart={
        <Text style={styles.matchingFor} numberOfLines={1}>
          {senderPet ? t('petDetail.matchingFor', { name: senderPet.name }) : t('petDetail.title')}
        </Text>
      }
      headerActions={
        <>
          <PressableSurface
            onPress={() => toggleFavorite.mutate({ petId: pet.id, isFavorite })}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel={isFavorite ? t('favorites.remove') : t('favorites.add')}
            style={[styles.headerButton, isFavorite && styles.heartButtonOn]}
          >
            <Icon
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={18}
              variant={isFavorite ? 'heart' : 'tertiary'}
            />
          </PressableSurface>
          <PressableSurface
            onPress={() => setIsReportOpen((current) => !current)}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel={t('petDetail.reportAction')}
            style={styles.headerButton}
          >
            <Icon name="flag-outline" size={16} variant="tertiary" />
          </PressableSurface>
        </>
      }
      footer={footer}
    >
      <View style={styles.hero}>
        <PetAvatar
          petId={pet.id}
          species={pet.species}
          breed={pet.breed}
          size="xl"
          photoUrl={pet.photos[0]}
        />
        <View style={styles.heroInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {pet.name}
            </Text>
            {pet.distanceKm !== undefined && (
              <Text style={styles.distance}>{`${pet.distanceKm.toFixed(1)} km`}</Text>
            )}
          </View>
          <Text style={styles.meta}>
            {[pet.breed, t(`pets.gender.${pet.gender}`).toLowerCase(), ageText].join(' · ')}
          </Text>
          <View style={styles.badges}>
            {pet.verified && (
              <View style={styles.verified}>
                <Icon name="shield-checkmark-outline" size={13} variant="primary" />
                <Text style={styles.verifiedLabel}>{t('petDetail.docsVerified')}</Text>
              </View>
            )}
            {pet.verified && <Text style={styles.badgeDot}>·</Text>}
            <Text style={styles.terms}>{studTermsLabel}</Text>
          </View>
        </View>
      </View>

      <View style={styles.stack}>
        {!eligible && <Notice tone="error" message={t('pets.breedingIneligible')} />}

        <View style={[styles.card, styles.stats]}>
          <Fact
            label={t('petDetail.stats.weight')}
            value={pet.weightKg ? t('petDetail.weightValue', { weight: pet.weightKg }) : '—'}
          />
          <Fact label={t('petDetail.stats.coat')} value={pet.coatColor || '—'} />
          <Fact
            label={t('petDetail.stats.registry')}
            value={
              pet.pedigreeCertified && pet.registrationNumber
                ? pet.registrationNumber
                : t('petDetail.stats.notRegistered')
            }
          />
        </View>

        {!!pet.description && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{t('petDetail.temperamentTitle')}</Text>
            <Text style={styles.description}>{pet.description}</Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('petDetail.healthDisclosure')}</Text>
          <View style={styles.grid}>
            <Fact
              half
              label={t('petDetail.vaccinationsLabel')}
              value={
                pet.vaccinationUpToDate
                  ? t('petDetail.vaccinationClaimed')
                  : t('pets.vaccinationValue.notConfirmed')
              }
            />
            <Fact
              half
              label={t('petDetail.lastVetCheckup')}
              value={pet.lastVetCheckup ? formatMonthYear(pet.lastVetCheckup, i18n.language) : '—'}
            />
            <Fact half label={t('petDetail.screeningLabel')} value={pet.hipScore ?? '—'} />
            <Fact
              half
              label={t('petDetail.ageEligibilityLabel')}
              value={t(eligible ? 'petDetail.eligibleValue' : 'petDetail.notEligibleValue', {
                age: ageText,
              })}
              tone={eligible ? 'success' : 'error'}
            />
          </View>
          {!!pet.certificatePath && (pet.certificateShared || pet.ownerId === userId) && (
            <CertificatePreview path={pet.certificatePath} verified={pet.verified} />
          )}
        </View>

        {owner && <PetOwnerCard owner={owner} city={pet.city} />}

        {blockedReason && <Notice tone="warning" message={blockedReason} />}

        {isReportOpen && <ReportPetCard petId={pet.id} onClose={() => setIsReportOpen(false)} />}

        {isRequestOpen && !alreadyRequested && (
          <SendMatchRequestForm
            recipientPet={pet}
            eligibleSenderPets={eligibleSenderPets}
            defaultSenderPetId={senderPetId}
            onCancel={() => setIsRequestOpen(false)}
            onSuccess={() => setIsRequestOpen(false)}
          />
        )}
      </View>
    </SheetFrame>
  );
}

const styles = StyleSheet.create((theme) => ({
  matchingFor: {
    fontFamily: theme.fonts.medium,
    fontSize: rf(12),
    color: theme.colors.text.subtle,
  },
  headerButton: {
    width: hs(36),
    height: hs(36),
    borderRadius: hs(18),
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartButtonOn: {
    backgroundColor: theme.colors.state.errorBg,
  },
  badgeDot: {
    fontSize: rf(12),
    color: theme.colors.border.dot,
  },
  sent: {
    height: vs(48),
    borderRadius: hs(12),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: hs(8),
    backgroundColor: theme.colors.background.chip,
  },
  sentText: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(14),
    color: theme.colors.brand.primary,
  },
  hint: {
    minHeight: vs(32),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: hs(6),
  },
  hintText: {
    fontSize: rf(12),
    color: theme.colors.text.subtle,
  },
  hero: {
    flexDirection: 'row',
    gap: hs(14),
    paddingBottom: vs(16),
  },
  heroInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: hs(8),
  },
  name: {
    flexShrink: 1,
    fontFamily: theme.fonts.display,
    fontSize: rf(22),
    color: theme.colors.text.primary,
  },
  distance: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.brand.primary,
  },
  meta: {
    marginTop: vs(2),
    fontSize: rf(13),
    color: theme.colors.text.secondary,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: hs(6),
    marginTop: vs(8),
  },
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hs(5),
  },
  verifiedLabel: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.brand.primary,
  },
  terms: {
    fontSize: rf(12),
    color: theme.colors.text.muted,
  },
  stack: {
    gap: vs(16),
  },
  card: {
    backgroundColor: theme.colors.background.surface,
    borderRadius: hs(16),
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    padding: hs(14),
    gap: vs(10),
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: hs(12),
    rowGap: vs(10),
  },
  fact: {
    flex: 1,
    minWidth: hs(96),
    gap: vs(3),
  },
  factHalf: {
    minWidth: '40%',
  },
  factLabel: {
    fontSize: rf(11),
    color: theme.colors.text.subtle,
  },
  factValue: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(13.5),
    color: theme.colors.text.primary,
  },
  factValueGrid: {
    fontFamily: theme.fonts.medium,
    fontSize: rf(12),
  },
  factSuccess: {
    color: theme.colors.brand.primary,
  },
  factError: {
    color: theme.colors.state.error,
  },
  section: {
    gap: vs(6),
  },
  sectionLabel: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.text.subtle,
  },
  description: {
    fontSize: rf(13.5),
    lineHeight: rf(20),
    color: theme.colors.text.primary,
  },
  cardTitle: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(14),
    color: theme.colors.text.primary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: hs(10),
    rowGap: vs(10),
  },
}));
