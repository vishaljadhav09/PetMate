import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import {
  Button,
  Chip,
  EmptyState,
  Input,
  Loading,
  Notice,
  ResponsiveList,
  ScreenContainer,
  ScreenHeader,
  SearchBar,
  SegmentedControl,
  Select,
  Text,
} from '@/common/components';
import { DiscoveryMap } from '@/features/pets/components/DiscoveryMap';
import { FilterSheet } from '@/features/pets/components/FilterSheet';
import { PetCard } from '@/features/pets/components/PetCard';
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

type ViewMode = 'list' | 'map';

export default function DiscoverTab() {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: myPets, isLoading: isMyPetsLoading } = useMyPets();
  const location = useCurrentLocation();
  const { data: myProfile } = useMyProfile();
  const [matchingForPetId, setMatchingForPetId] = useState<string | undefined>(undefined);
  const [breedQuery, setBreedQuery] = useState('');
  const [filters, setFilters] = useState<DiscoverFilters>(DEFAULT_DISCOVER_FILTERS);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [mapSelectedId, setMapSelectedId] = useState<string | undefined>(undefined);
  const { data: savedIds } = useFavoritePetIds();
  const [cityQuery, setCityQuery] = useState('');
  const debouncedBreed = useDebouncedValue(breedQuery);

  const { request: requestLocation } = location;
  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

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

  const nearby = useNearbyPets(
    origin && matchingForPet
      ? {
          lat: origin.lat,
          lng: origin.lng,
          radiusKm: filters.radiusKm,
          myPetId: matchingForPet.id,
          breed: debouncedBreed,
          verifiedOnly: filters.verifiedOnly,
          vaccinatedOnly: filters.vaccinatedOnly,
        }
      : undefined
  );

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
  const activeFilterCount = countActiveFilters(filters);
  const mapSelectedPet = results.find((pet) => pet.id === mapSelectedId) ?? results[0];

  const header = <ScreenHeader title={t('discover.title')} subtitle={t('discover.subtitle')} />;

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
          glyph="🐕"
          title={t('discover.noEligiblePetsTitle')}
          message={t('discover.noEligiblePetsMessage')}
          actionLabel={t('myPets.addPet')}
          onAction={() => router.push('/pet/new')}
        />
      </ScreenContainer>
    );
  }

  const needsLocation = !origin && location.status !== 'loading';
  if (needsLocation) {
    return (
      <ScreenContainer contentWidth="wide" edges={[]}>
        {header}
        <View className="gap-3">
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

  const isLoading = nearby.isLoading || location.status === 'loading';

  const listHeader = (
    <View>
      {header}

      <View className="gap-3 pb-3.5">
        <Select
          label={t('discover.matchingForLabel')}
          value={matchingForPet.id}
          onChange={setMatchingForPetId}
          options={eligibleOwnPets.map((pet) => ({
            label: `${pet.name} — ${pet.breed} (${t(`pets.gender.${pet.gender}`)})`,
            value: pet.id,
          }))}
        />

        <SearchBar
          value={breedQuery}
          onChangeText={setBreedQuery}
          placeholder={t('discover.searchPlaceholder')}
        />

        <View className="flex-row items-center gap-2">
          <View className="flex-1 flex-row flex-wrap items-center gap-2">
            <Chip
              label={
                activeFilterCount > 0
                  ? t('discover.filters.buttonWithCount', { count: activeFilterCount })
                  : t('discover.filters.button')
              }
              selected={activeFilterCount > 0}
              onPress={() => setIsFilterSheetOpen(true)}
            />
            <Chip
              label={t('discover.savedFilter', { count: savedIds?.length ?? 0 })}
              selected={savedOnly}
              onPress={() => setSavedOnly((current) => !current)}
            />
          </View>
          <View className="w-28">
            <SegmentedControl
              size="sm"
              value={viewMode}
              onChange={(next) => setViewMode(next as ViewMode)}
              options={[
                { label: t('discover.view.list'), value: 'list' },
                { label: t('discover.view.map'), value: 'map' },
              ]}
            />
          </View>
        </View>
      </View>

      <Text variant="caption" color="muted" className="pb-3">
        {t('discover.approximateNote')}
      </Text>

      {nearby.isError && (
        <View className="pb-3">
          <Notice tone="error" message={t('errors.generic')} />
        </View>
      )}

      {!isLoading && results.length > 0 && (
        <Text variant="bodySmall" color="secondary" className="pb-3">
          {t('discover.resultCount', { count: results.length })}
        </Text>
      )}

      {viewMode === 'map' && origin && !isLoading && results.length > 0 && (
        <View className="gap-3 pb-3">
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

  const emptyState = (
    <EmptyState glyph="🔍" title={t('discover.emptyTitle')} message={t('discover.emptyMessage')} />
  );
  const showMapInstead = viewMode === 'map' && results.length > 0;
  let emptyComponent = emptyState;
  if (isLoading) emptyComponent = <Loading />;
  else if (showMapInstead) emptyComponent = <View />;

  function openPet(petId: string) {
    router.push({
      pathname: '/pet/[id]',
      params: { id: petId, senderPetId: matchingForPet.id },
    });
  }

  return (
    <ScreenContainer contentWidth="wide" edges={[]}>
      <FilterSheet
        visible={isFilterSheetOpen}
        filters={filters}
        myBreed={matchingForPet.breed}
        onApply={(next) => {
          setFilters(next);
          setIsFilterSheetOpen(false);
        }}
        onDismiss={() => setIsFilterSheetOpen(false)}
      />
      <ResponsiveList
        data={isLoading || viewMode === 'map' ? [] : results}
        keyExtractor={(pet) => pet.id}
        headerComponent={listHeader}
        renderItem={(pet) => <PetCard pet={pet} onPress={() => openPet(pet.id)} />}
        onEndReached={() => {
          if (nearby.hasNextPage && !nearby.isFetchingNextPage) nearby.fetchNextPage();
        }}
        footerComponent={nearby.isFetchingNextPage ? <Loading /> : undefined}
        emptyComponent={emptyComponent}
      />
    </ScreenContainer>
  );
}
