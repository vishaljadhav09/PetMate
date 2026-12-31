import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import {
  Button,
  EmptyState,
  Icon,
  LoadError,
  Loading,
  QueryRefreshControl,
  ResponsiveList,
  ScreenContainer,
  ScreenHeader,
} from '@/common/components';
import { MyPetCard } from '@/features/pets/components/MyPetCard';
import { useMyPets } from '@/features/pets/hooks/usePets';
import { hs, vs } from '@/theme/metrics';

export default function MyPetsTab() {
  const { t } = useTranslation();
  const router = useRouter();
  const petsQuery = useMyPets();
  const list = petsQuery.data ?? [];
  const subtitle = t('myPets.subtitleCounts', {
    total: list.length,
    available: list.filter((pet) => pet.availableForMatching).length,
    verified: list.filter((pet) => pet.verified).length,
  });

  let emptyComponent = (
    <EmptyState title={t('myPets.emptyTitle')} message={t('myPets.emptyMessage')} />
  );
  if (petsQuery.isLoading) emptyComponent = <Loading />;
  else if (petsQuery.isError) {
    emptyComponent = <LoadError error={petsQuery.error} onRetry={() => petsQuery.refetch()} />;
  }

  return (
    <ScreenContainer contentWidth="wide" edges={[]}>
      <ScreenHeader
        title={t('myPets.title')}
        subtitle={subtitle}
        align="top"
        right={
          <Button
            title={t('myPets.addPetShort')}
            size="sm"
            style={styles.add}
            leftIcon={<Icon name="add" size={15} variant="inverse" />}
            onPress={() => router.push('/pet/new')}
          />
        }
      />
      <ResponsiveList
        data={list}
        gap={10}
        refreshControl={<QueryRefreshControl />}
        keyExtractor={(pet) => pet.id}
        headerComponent={<View style={styles.listTop} />}
        renderItem={(pet) => (
          <MyPetCard
            pet={pet}
            onEdit={() => router.push({ pathname: '/pet/[id]/edit', params: { id: pet.id } })}
            onViewMatches={() => router.navigate('/')}
          />
        )}
        emptyComponent={emptyComponent}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create(() => ({
  add: {
    minHeight: vs(40),
    paddingHorizontal: hs(14),
    borderRadius: 999,
  },
  listTop: {
    height: vs(12),
  },
}));
