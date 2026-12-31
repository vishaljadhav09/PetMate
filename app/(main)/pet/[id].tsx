import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import {
  Button,
  EmptyState,
  Icon,
  LoadError,
  Loading,
  Notice,
  SheetFrame,
  Text,
  PressableSurface,
  SHEET_HEADER_SLOP,
} from '@/common/components';
import {
  CertificatePreview,
  CertificateToggle,
} from '@/features/pets/components/CertificatePreview';
import { PetHero } from '@/features/pets/components/PetHero';
import { PetOwnerCard } from '@/features/pets/components/PetOwnerCard';
import { ReportPetCard } from '@/features/pets/components/ReportPetCard';
import { SendMatchRequestForm } from '@/features/pets/components/SendMatchRequestForm';
import { useFavoritePetIds, useToggleFavorite } from '@/features/pets/hooks/useFavorites';
import { useMatchRequests } from '@/features/pets/hooks/useMatchRequests';
import { useMyPets, usePet, usePetOwner } from '@/features/pets/hooks/usePets';
import { ageLabel, isBreedingEligible } from '@/features/pets/utils/breedingEligibility';
import { getMatchIncompatibilityReason } from '@/features/pets/utils/matchCompatibility';
import { ownerPlace } from '@/features/pets/utils/ownerPlace';
import { useGoBack } from '@/hooks/useGoBack';
import { useAuthStore } from '@/providers/auth/authStore';
import { hs, rf, vs } from '@/theme/metrics';
import { distanceBetweenKm } from '@/utils/distance';
import { formatMonthYear } from '@/utils/formatDate';
import { isNotFoundError } from '@/utils/friendlyError';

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
  const goBack = useGoBack();
  const { id, senderPetId, distanceKm } = useLocalSearchParams<{
    id: string;
    senderPetId?: string;
    distanceKm?: string;
  }>();
  const petQuery = usePet(id);
  const pet = petQuery.data;
  const userId = useAuthStore((s) => s.user?.id);
  const ownerId = pet?.ownerId ?? '';
  const { data: owner } = usePetOwner(ownerId);
  const { data: myPets } = useMyPets();
  const { data: favoriteIds } = useFavoritePetIds();
  const toggleFavorite = useToggleFavorite();
  const { data: requests } = useMatchRequests();
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);

  if (!pet) {
    let placeholder = <Loading />;
    if (isNotFoundError(petQuery.error)) {
      placeholder = (
        <EmptyState
          title={t('petDetail.unavailableTitle')}
          message={t('petDetail.unavailableMessage')}
        />
      );
    } else if (petQuery.isError) {
      placeholder = <LoadError error={petQuery.error} onRetry={() => petQuery.refetch()} />;
    }
    return (
      <SheetFrame onDismiss={goBack} title={t('petDetail.title')}>
        {placeholder}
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

  // Discover passes the distance from its chosen origin; elsewhere measure between the two pets.
  const parsedDistance = distanceKm ? Number(distanceKm) : NaN;
  const petsDistanceKm = pet.ownerId === userId ? undefined : distanceBetweenKm(senderPet, pet);
  const shownDistanceKm = Number.isFinite(parsedDistance) ? parsedDistance : petsDistanceKm;
  const place = ownerPlace(owner, pet.city);
  const certificatePath =
    pet.certificateShared || pet.ownerId === userId ? pet.certificatePath : undefined;

  const hasOwnPets = !!myPets && myPets.length > 0;
  const canSendRequest = hasOwnPets && eligible && eligibleSenderPets.length > 0;
  let blockedReason: string | null = null;
  if (!hasOwnPets) {
    blockedReason = t('petDetail.noOwnPetMessage');
  } else if (eligibleSenderPets.length === 0) {
    blockedReason = t(`pets.matchIncompatibility.${incompatibilityReason}`);
  }

  // The database allows one live request (new or accepted) per pair of pets.
  const liveRequest = (requests ?? []).find(
    (request) =>
      (request.status === 'new' || request.status === 'accepted') &&
      request.senderPetId === senderPet?.id &&
      request.recipientPetId === pet.id
  );
  const alreadyRequested = !!liveRequest;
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
        <Text style={styles.sentText}>
          {liveRequest?.status === 'accepted'
            ? t('petDetail.requestAccepted')
            : t('petDetail.requestSentSuccess')}
        </Text>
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
      onDismiss={goBack}
      headerStart={
        <View style={styles.forPill}>
          <Text style={styles.forPillText} numberOfLines={1}>
            {senderPet ? t('petDetail.forPet', { name: senderPet.name }) : t('petDetail.title')}
          </Text>
        </View>
      }
      headerActions={
        <>
          <PressableSurface
            onPress={() => toggleFavorite.mutate({ petId: pet.id, isFavorite })}
            hitSlop={SHEET_HEADER_SLOP}
            accessibilityRole="button"
            accessibilityLabel={isFavorite ? t('favorites.remove') : t('favorites.add')}
            style={styles.headerButton}
          >
            <Icon
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={18}
              variant={isFavorite ? 'onImageHeart' : 'onImage'}
            />
          </PressableSurface>
          <PressableSurface
            onPress={() => setIsReportOpen((current) => !current)}
            hitSlop={SHEET_HEADER_SLOP}
            accessibilityRole="button"
            accessibilityLabel={t('petDetail.reportAction')}
            style={styles.headerButton}
          >
            <Icon name="flag-outline" size={17} variant="onImage" />
          </PressableSurface>
        </>
      }
      hero={
        <PetHero
          pet={pet}
          distanceKm={shownDistanceKm}
          compact={isReportOpen || (isRequestOpen && !alreadyRequested)}
        />
      }
      footer={footer}
    >
      <View style={styles.stack}>
        {(pet.verified || !!place) && (
          <View style={styles.badges}>
            {pet.verified && (
              <View style={styles.verified}>
                <Icon name="shield-checkmark-outline" size={14} variant="primary" />
                <Text style={styles.verifiedLabel}>{t('petDetail.docsVerified')}</Text>
              </View>
            )}
            {pet.verified && !!place && <Text style={styles.badgeDot}>·</Text>}
            {!!place && <Text style={styles.place}>{place}</Text>}
          </View>
        )}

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
              pet.pedigreeCertified
                ? (pet.registrationNumber ?? t('pets.registered'))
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
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{t('petDetail.healthDisclosure')}</Text>
            {!!certificatePath && (
              <CertificateToggle
                isOpen={isCertificateOpen}
                onToggle={() => setIsCertificateOpen((current) => !current)}
              />
            )}
          </View>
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
          {!!certificatePath && isCertificateOpen && (
            <CertificatePreview path={certificatePath} verified={pet.verified} />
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
  forPill: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    paddingHorizontal: hs(10),
    paddingVertical: vs(4),
    borderRadius: 999,
    backgroundColor: theme.colors.overlay.imageControl,
  },
  forPillText: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.text.onImage,
  },
  headerButton: {
    width: hs(36),
    height: hs(36),
    borderRadius: hs(18),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.overlay.imageControl,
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
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: hs(10),
    rowGap: vs(4),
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
  place: {
    flexShrink: 1,
    fontSize: rf(12.5),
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
    padding: hs(16),
    gap: vs(12),
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: hs(12),
    rowGap: vs(10),
  },
  fact: {
    flex: 1,
    minWidth: hs(88),
    gap: vs(3),
  },
  factHalf: {
    minWidth: '40%',
  },
  factLabel: {
    fontSize: rf(12),
    color: theme.colors.text.subtle,
  },
  factValue: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(14),
    color: theme.colors.text.primary,
  },
  factValueGrid: {
    fontFamily: theme.fonts.medium,
    fontSize: rf(12.5),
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
    fontSize: rf(14),
    lineHeight: rf(23),
    color: theme.colors.text.primary,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: hs(12),
  },
  cardTitle: {
    flex: 1,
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
