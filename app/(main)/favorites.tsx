import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import {
  EmptyState,
  LoadError,
  Loading,
  QueryRefreshControl,
  ResponsiveList,
  ScreenContainer,
  ScreenHeader,
} from '@/common/components';
import { PetCard } from '@/features/pets/components/PetCard';
import { useFavoritePetIds } from '@/features/pets/hooks/useFavorites';
import { usePets } from '@/features/pets/hooks/usePets';
import { useGoBack } from '@/hooks/useGoBack';

export default function FavoritesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const goBack = useGoBack();
  const idsQuery = useFavoritePetIds();
  const { data: favoriteIds, isLoading: isIdsLoading } = idsQuery;
  const hasFavorites = !!favoriteIds && favoriteIds.length > 0;
  const petsQuery = usePets({ ids: favoriteIds }, hasFavorites);
  const { data: pets, isLoading: isPetsLoading } = petsQuery;

  const isLoading = isIdsLoading || (hasFavorites && isPetsLoading);

  const failed = [idsQuery, petsQuery].find((query) => query.isError && !query.data);

  let emptyComponent = (
    <EmptyState
      glyph="🤍"
      title={t('favorites.emptyTitle')}
      message={t('favorites.emptyMessage')}
    />
  );
  if (failed) {
    emptyComponent = <LoadError error={failed.error} onRetry={() => failed.refetch()} />;
  }

  return (
    <ScreenContainer contentWidth="wide" edges={['top', 'bottom']}>
      <ScreenHeader
        title={t('favorites.title')}
        subtitle={t('favorites.subtitle')}
        onBack={goBack}
      />

      {isLoading ? (
        <Loading />
      ) : (
        <ResponsiveList
          data={hasFavorites ? (pets ?? []) : []}
          keyExtractor={(pet) => pet.id}
          renderItem={(pet) => (
            <PetCard
              pet={pet}
              onPress={() => router.push({ pathname: '/pet/[id]', params: { id: pet.id } })}
            />
          )}
          withTabBar={false}
          refreshControl={<QueryRefreshControl />}
          emptyComponent={emptyComponent}
        />
      )}
    </ScreenContainer>
  );
}
