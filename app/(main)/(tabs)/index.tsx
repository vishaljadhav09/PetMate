import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import {
  Button,
  EmptyState,
  Input,
  Loading,
  Notice,
  QueryRefreshControl,
  ResponsiveList,
  ScreenContainer,
  ScreenHeader,
  Text,
} from '@/common/components';
import { usePermissionsStore } from '@/features/permissions/stores/permissionsStore';
import { DiscoverSearchRow } from '@/features/pets/components/DiscoverSearchRow';
import { DiscoveryMap } from '@/features/pets/components/DiscoveryMap';
import { FilterSheet } from '@/features/pets/components/FilterSheet';
import { MatchingForPicker } from '@/features/pets/components/MatchingForPicker';
import { PetCard } from '@/features/pets/components/PetCard';
import { QuickFilterBar } from '@/features/pets/components/QuickFilterBar';
import { useFavoritePetIds } from '@/features/pets/hooks/useFavorites';
import { useMyPets, useNearbyPets, useOwnerRatings } from '@/features/pets/hooks/usePets';
import { isBreedingEligible } from '@/features/pets/utils/breedingEligibility';
import {
  applyDiscoverFilters,
  countActiveFilters,
  DEFAULT_DISCOVER_FILTERS,
} from '@/features/pets/utils/discoverFilters';
import type { DiscoverFilters } from '@/features/pets/utils/discoverFilters';
import { useMyProfile } from '@/features/profile/hooks/useProfile';
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useScreenDimensions } from '@/hooks/useScreenDimensions';
import { hs, rf, vs } from '@/theme/metrics';

type QuickToggleKey = 'verifiedOnly' | 'vaccinatedOnly' | 'sameBreedOnly';

const FILTER_PREVIEW_DELAY_MS = 350;

/** Below this window height (landscape phones) the filters scroll with the list instead of pinning. */
const COMPACT_HEIGHT = 520;

export default function DiscoverTab() {
  const { t } = useTranslation();
  const router = useRouter();
  const { height: windowHeight } = useScreenDimensions();
  const isCompact = windowHeight < COMPACT_HEIGHT;
  const { data: myPets, isLoading: isMyPetsLoading } = useMyPets();
  const location = useCurrentLocation();
  const { data: myProfile } = useMyProfile();
  const [matchingForPetId, setMatchingForPetId] = useState<string | undefined>(undefined);
  const [breedQuery, setBreedQuery] = useState('');
  const [filters, setFilters] = useState<DiscoverFilters>(DEFAULT_DISCOVER_FILTERS);
  const [draftFilters, setDraftFilters] = useState<DiscoverFilters>(DEFAULT_DISCOVER_FILTERS);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [mapSelectedId, setMapSelectedId] = useState<string | undefined>(undefined);
  const { data: savedIds } = useFavoritePetIds();
  const [cityQuery, setCityQuery] = useState('');
  const debouncedBreed = useDebouncedValue(breedQuery);
  const debouncedDraft = useDebouncedValue(draftFilters, FILTER_PREVIEW_DELAY_MS);

  // The startup prompts own the location dialog; wait for them, then read without asking again.
  const permissionsAsked = usePermissionsStore((s) => s.askedForUserId !== null);
  const { locate } = location;
  useEffect(() => {
    if (permissionsAsked) locate();
  }, [permissionsAsked, locate]);

  const eligibleOwnPets = useMemo(
    () => (myPets ?? []).filter((pet) => pet.availableForMatching && isBreedingEligible(pet)),
    [myPets]
  );

  const matchingForPet =
    eligibleOwnPets.find((pet) => pet.id === matchingForPetId) ?? eligibleOwnPets[0];

  // Device location wins; once it has failed or been denied, search from the saved home address.
  const deviceLocationSettled = location.status !== 'idle' && location.status !== 'loading';
  const origin =
    location.coordinates ?? (deviceLocationSettled ? myProfile?.homeLocation : undefined);

  const searchArgs = (searchFilters: DiscoverFilters) =>
    origin && matchingForPet
      ? {
          lat: origin.lat,
          lng: origin.lng,
          radiusKm: searchFilters.radiusKm,
          myPetId: matchingForPet.id,
          breed: debouncedBreed,
          verifiedOnly: searchFilters.verifiedOnly,
          vaccinatedOnly: searchFilters.vaccinatedOnly,
        }
      : undefined;

  const nearby = useNearbyPets(searchArgs(filters));
  // While the filter sheet is open, run the draft filters too so its button can show the count.
  const draftNearby = useNearbyPets(isFilterSheetOpen ? searchArgs(debouncedDraft) : undefined);

  const nearbyPets = useMemo(() => nearby.data?.pages.flat() ?? [], [nearby.data]);
  const ownerRatings = useOwnerRatings(
    filters.sortBy === 'rating' ? nearbyPets.map((pet) => pet.ownerId) : []
  );
  const matchingBreed = matchingForPet?.breed ?? '';
  const results = useMemo(
    () =>
      applyDiscoverFilters(nearbyPets, filters, {
        myBreed: matchingBreed,
        ownerRatings,
        savedIds: savedOnly ? (savedIds ?? []) : undefined,
      }),
    [nearbyPets, filters, matchingBreed, ownerRatings, savedOnly, savedIds]
  );

  const draftResultCount = useMemo(() => {
    if (!draftNearby.data || draftFilters !== debouncedDraft) return undefined;
    return applyDiscoverFilters(draftNearby.data.pages.flat(), debouncedDraft, {
      myBreed: matchingBreed,
      ownerRatings: {},
      savedIds: savedOnly ? (savedIds ?? []) : undefined,
    }).length;
  }, [draftNearby.data, draftFilters, debouncedDraft, matchingBreed, savedOnly, savedIds]);

  const activeFilterCount = countActiveFilters(filters);
  const mapSelectedPet = results.find((pet) => pet.id === mapSelectedId) ?? results[0];

  const subtitle =
    myProfile?.city && matchingForPet
      ? t('discover.subtitleNear', {
          place: myProfile.city,
          species: t(`discover.speciesPlural.${matchingForPet.species}`),
        })
      : t('discover.subtitle');
  const header = <ScreenHeader title={t('discover.title')} subtitle={subtitle} divider={false} />;

  if (isMyPetsLoading) {
    return (
      <ScreenContainer contentWidth="wide" edges={[]}>
        {header}
        <Loading />
      </ScreenContainer>
    );
  }

  if (!matchingForPet) {
    return (
      <ScreenContainer contentWidth="wide" edges={[]}>
        {header}
        <EmptyState
          title={t('discover.noEligiblePetsTitle')}
          message={t('discover.noEligiblePetsMessage')}
          actionLabel={t('myPets.addPet')}
          onAction={() => router.push('/pet/new')}
        />
      </ScreenContainer>
    );
  }

  const isLocating = location.status === 'idle' || location.status === 'loading';
  const needsLocation = !origin && !isLocating;
  if (needsLocation) {
    return (
      <ScreenContainer contentWidth="wide" edges={[]}>
        {header}
        <View style={styles.locationForm}>
          <Notice
            tone="warning"
            message={
              location.status === 'denied'
                ? t('discover.locationDenied')
                : t('discover.locationUnavailable')
            }
          />
          <Input
            value={cityQuery}
            onChangeText={setCityQuery}
            placeholder={t('discover.cityPlaceholder')}
            autoCapitalize="words"
          />
          <Button
            title={t('discover.searchCityAction')}
            fullWidth
            disabled={!cityQuery.trim()}
            onPress={() => location.setFromCity(cityQuery)}
          />
          <Button
            title={t('discover.retryLocationAction')}
            variant="outline"
            fullWidth
            onPress={() => location.request()}
          />
        </View>
      </ScreenContainer>
    );
  }

  const isLoading = nearby.isLoading || isLocating;

  function openPet(petId: string) {
    // The profile query has no distance: only the nearby search knows where the user is.
    const distanceKm = nearbyPets.find((pet) => pet.id === petId)?.distanceKm;
    router.push({
      pathname: '/pet/[id]',
      params: { id: petId, senderPetId: matchingForPet?.id, distanceKm },
    });
  }

  function toggleQuickFilter(key: QuickToggleKey) {
    setFilters((current) => ({ ...current, [key]: !current[key] }));
  }

  // Stays put while the result cards scroll underneath it.
  const fixedHeader = (
    <View>
      {header}

      <View style={styles.controls}>
        <MatchingForPicker
          pets={eligibleOwnPets}
          selectedId={matchingForPet.id}
          onSelect={setMatchingForPetId}
        />
        <DiscoverSearchRow
          query={breedQuery}
          onChangeQuery={setBreedQuery}
          activeFilterCount={activeFilterCount}
          onOpenFilters={() => setIsFilterSheetOpen(true)}
        />
        <QuickFilterBar
          filters={filters}
          savedOnly={savedOnly}
          mapOpen={mapOpen}
          onToggle={toggleQuickFilter}
          onToggleSaved={() => setSavedOnly((current) => !current)}
          onToggleMap={() => setMapOpen((current) => !current)}
          onOpenFilters={() => setIsFilterSheetOpen(true)}
        />
      </View>

      {nearby.isError && (
        <View style={styles.errorNotice}>
          <Notice tone="error" message={t('errors.generic')} />
        </View>
      )}

      <View style={styles.countRow}>
        {!isLoading && (
          <Text style={styles.count}>{t('discover.resultCount', { count: results.length })}</Text>
        )}
        <Text style={styles.privacy}>{t('discover.privacyZone')}</Text>
      </View>
    </View>
  );

  const listHeader = (
    <View style={styles.listTop}>
      {isCompact && fixedHeader}
      {mapOpen && origin && !isLoading && results.length > 0 && (
        <View style={styles.map}>
          <DiscoveryMap
            pets={results}
            origin={origin}
            radiusKm={filters.radiusKm}
            selectedPetId={mapSelectedPet?.id}
            onSelectPet={(pet) => setMapSelectedId(pet.id)}
          />
          {mapSelectedPet && (
            <PetCard pet={mapSelectedPet} onPress={() => openPet(mapSelectedPet.id)} />
          )}
        </View>
      )}
    </View>
  );

  const showMapInstead = mapOpen && results.length > 0;
  let emptyComponent = (
    <EmptyState
      title={t('discover.emptyTitle')}
      message={t('discover.emptyMessage')}
      actionLabel={t('discover.resetFilters')}
      onAction={() => {
        setFilters(DEFAULT_DISCOVER_FILTERS);
        setSavedOnly(false);
        setBreedQuery('');
      }}
    />
  );
  if (isLoading) emptyComponent = <Loading />;
  else if (showMapInstead) emptyComponent = <View />;

  return (
    <ScreenContainer contentWidth="wide" edges={[]}>
      <FilterSheet
        visible={isFilterSheetOpen}
        filters={filters}
        myBreed={matchingForPet.breed}
        resultCount={draftResultCount}
        onDraftChange={setDraftFilters}
        onApply={(next) => {
          setFilters(next);
          setIsFilterSheetOpen(false);
        }}
        onDismiss={() => setIsFilterSheetOpen(false)}
      />
      {!isCompact && fixedHeader}
      <ResponsiveList
        data={isLoading || mapOpen ? [] : results}
        keyExtractor={(pet) => pet.id}
        headerComponent={listHeader}
        renderItem={(pet) => <PetCard pet={pet} onPress={() => openPet(pet.id)} />}
        onEndReached={() => {
          if (nearby.hasNextPage && !nearby.isFetchingNextPage) nearby.fetchNextPage();
        }}
        footerComponent={nearby.isFetchingNextPage ? <Loading /> : undefined}
        emptyComponent={emptyComponent}
        refreshControl={<QueryRefreshControl />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create((theme) => ({
  listTop: {
    paddingTop: vs(10),
  },
  locationForm: {
    gap: vs(12),
  },
  controls: {
    gap: vs(12),
    paddingBottom: vs(4),
  },
  errorNotice: {
    paddingBottom: vs(12),
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: vs(8),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.subtle,
    gap: hs(8),
  },
  count: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.text.primary,
  },
  privacy: {
    fontSize: rf(11),
    color: theme.colors.text.subtle,
  },
  map: {
    gap: vs(12),
    paddingBottom: vs(12),
  },
}));
