import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import {
  EmptyState,
  LoadError,
  Loading,
  Notice,
  QueryRefreshControl,
  ResponsiveList,
  ScreenContainer,
  ScreenHeader,
  Text,
} from '@/common/components';
import { DiscoverSearchRow } from '@/features/pets/components/DiscoverSearchRow';
import { DiscoveryMap } from '@/features/pets/components/DiscoveryMap';
import { FilterSheet } from '@/features/pets/components/FilterSheet';
import { MatchingForPicker } from '@/features/pets/components/MatchingForPicker';
import { PetCard } from '@/features/pets/components/PetCard';
import { QuickFilterBar } from '@/features/pets/components/QuickFilterBar';
import { useMyPets, useNearbyPets } from '@/features/pets/hooks/usePets';
import { isBreedingEligible } from '@/features/pets/utils/breedingEligibility';
import {
  countActiveFilters,
  DEFAULT_DISCOVER_FILTERS,
} from '@/features/pets/utils/discoverFilters';
import type { DiscoverFilters } from '@/features/pets/utils/discoverFilters';
import { useMyProfile } from '@/features/profile/hooks/useProfile';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useScreenDimensions } from '@/hooks/useScreenDimensions';
import { hs, rf, vs } from '@/theme/metrics';
import { friendlyError } from '@/utils/friendlyError';

type QuickToggleKey = 'verifiedOnly' | 'vaccinatedOnly' | 'sameBreedOnly';

const FILTER_PREVIEW_DELAY_MS = 350;

/** Below this window height (landscape phones) the filters scroll with the list instead of pinning. */
const COMPACT_HEIGHT = 520;

export default function DiscoverTab() {
  const { t } = useTranslation();
  const router = useRouter();
  const { height: windowHeight } = useScreenDimensions();
  const isCompact = windowHeight < COMPACT_HEIGHT;
  const myPetsQuery = useMyPets();
  const myPets = myPetsQuery.data;
  const { data: myProfile } = useMyProfile();
  const [matchingForPetId, setMatchingForPetId] = useState<string | undefined>(undefined);
  const [breedQuery, setBreedQuery] = useState('');
  const [filters, setFilters] = useState<DiscoverFilters>(DEFAULT_DISCOVER_FILTERS);
  const [draftFilters, setDraftFilters] = useState<DiscoverFilters>(DEFAULT_DISCOVER_FILTERS);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [mapSelectedId, setMapSelectedId] = useState<string | undefined>(undefined);
  const debouncedBreed = useDebouncedValue(breedQuery);
  const debouncedDraft = useDebouncedValue(draftFilters, FILTER_PREVIEW_DELAY_MS);

  const eligibleOwnPets = useMemo(
    () => (myPets ?? []).filter((pet) => pet.availableForMatching && isBreedingEligible(pet)),
    [myPets]
  );

  const matchingForPet =
    eligibleOwnPets.find((pet) => pet.id === matchingForPetId) ?? eligibleOwnPets[0];

  // Distances are measured from the matching pet's address.
  const origin =
    matchingForPet?.lat !== undefined && matchingForPet.lng !== undefined
      ? { lat: matchingForPet.lat, lng: matchingForPet.lng }
      : myProfile?.homeLocation;

  const searchArgs = (searchFilters: DiscoverFilters) =>
    origin && matchingForPet
      ? {
          lat: origin.lat,
          lng: origin.lng,
          filters: searchFilters,
          myPetId: matchingForPet.id,
          breed: debouncedBreed,
          savedOnly,
        }
      : undefined;

  const nearby = useNearbyPets(searchArgs(filters));
  // While the filter sheet is open, run the draft filters too so its button can show the count.
  const draftNearby = useNearbyPets(isFilterSheetOpen ? searchArgs(debouncedDraft) : undefined);

  const results = useMemo(
    () => nearby.data?.pages.flatMap((page) => page.pets) ?? [],
    [nearby.data]
  );
  const resultCount = nearby.data?.pages.at(-1)?.total ?? 0;
  const draftResultCount =
    draftFilters === debouncedDraft ? draftNearby.data?.pages[0].total : undefined;

  const activeFilterCount = countActiveFilters(filters);
  const mapSelectedPet = results.find((pet) => pet.id === mapSelectedId) ?? results[0];

  const subtitle = matchingForPet?.city
    ? t('discover.subtitleNear', {
        place: matchingForPet.city,
        species: t(`discover.speciesPlural.${matchingForPet.species}`),
      })
    : t('discover.subtitle');
  const header = <ScreenHeader title={t('discover.title')} subtitle={subtitle} divider={false} />;

  if (!myPets && myPetsQuery.isError) {
    return (
      <ScreenContainer contentWidth="wide" edges={[]}>
        {header}
        <LoadError error={myPetsQuery.error} onRetry={() => myPetsQuery.refetch()} />
      </ScreenContainer>
    );
  }

  if (myPetsQuery.isLoading) {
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

  const { isLoading } = nearby;

  function openPet(petId: string) {
    // The profile query has no distance: only the nearby search knows where the user is.
    const distanceKm = results.find((pet) => pet.id === petId)?.distanceKm;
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

      {nearby.isError && results.length > 0 && (
        <View style={styles.errorNotice}>
          <Notice tone="error" message={friendlyError(nearby.error, t)} />
        </View>
      )}

      <View style={styles.countRow}>
        {!isLoading && !(nearby.isError && results.length === 0) && (
          <Text style={styles.count}>{t('discover.resultCount', { count: resultCount })}</Text>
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
  else if (nearby.isError) {
    emptyComponent = <LoadError error={nearby.error} onRetry={() => nearby.refetch()} />;
  } else if (showMapInstead) emptyComponent = <View />;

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
