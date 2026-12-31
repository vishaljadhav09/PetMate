import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import {
  Button,
  Icon,
  LoadError,
  Loading,
  Notice,
  QueryRefreshControl,
  ScreenContainer,
  ScreenHeader,
  Switch,
  Text,
  PressableSurface,
} from '@/common/components';
import { signOut } from '@/features/auth/services/authService';
import { useFavoritePetIds } from '@/features/pets/hooks/useFavorites';
import { useMatchRequests } from '@/features/pets/hooks/useMatchRequests';
import { useMyPets } from '@/features/pets/hooks/usePets';
import { DeleteAccountDialog } from '@/features/profile/components/DeleteAccountDialog';
import { EditProfileSheet } from '@/features/profile/components/EditProfileSheet';
import { LanguageSelector } from '@/features/profile/components/LanguageSelector';
import { OwnerIdentityCard } from '@/features/profile/components/OwnerIdentityCard';
import { ProfileRow } from '@/features/profile/components/ProfileRow';
import { ReviewsList } from '@/features/profile/components/ReviewsList';
import { useMyProfile, useSetMatchAlerts } from '@/features/profile/hooks/useProfile';
import { useBottomPadding } from '@/hooks/useBottomPadding';
import { useAuthStore } from '@/providers/auth/authStore';
import { hs, rf, vs } from '@/theme/metrics';

export default function ProfileTab() {
  const { t } = useTranslation();
  const router = useRouter();
  const tabBarPadding = useBottomPadding();
  const email = useAuthStore((s) => s.user?.email);
  const profileQuery = useMyProfile();
  const profile = profileQuery.data;
  const { data: myPets } = useMyPets();
  const { data: requests } = useMatchRequests();
  const { data: favoriteIds } = useFavoritePetIds();
  const setMatchAlerts = useSetMatchAlerts();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteDialogVisible, setIsDeleteDialogVisible] = useState(false);

  if (!profile) {
    return (
      <ScreenContainer edges={[]}>
        {profileQuery.isError ? (
          <>
            <LoadError error={profileQuery.error} onRetry={() => profileQuery.refetch()} />
            <Button
              title={t('profile.signOutAction')}
              variant="ghost"
              fullWidth
              onPress={signOut}
            />
          </>
        ) : (
          <Loading fullScreen />
        )}
      </ScreenContainer>
    );
  }

  const pets = myPets ?? [];
  const verifiedPetCount = pets.filter((pet) => pet.verified).length;
  const completedMatches = (requests ?? []).filter((r) => r.status === 'completed').length;
  const openEdit = () => setIsEditOpen(true);

  return (
    <ScreenContainer edges={[]}>
      <ScreenHeader
        title={t('profile.title')}
        subtitle={t('profile.subtitle')}
        right={
          <Button
            title={t('profile.editAction')}
            variant="secondary"
            size="sm"
            style={styles.edit}
            leftIcon={<Icon name="pencil-outline" size={13} variant="secondary" />}
            onPress={openEdit}
          />
        }
      />

      <ScrollView
        refreshControl={<QueryRefreshControl />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: tabBarPadding }]}
      >
        <OwnerIdentityCard
          profile={profile}
          email={email}
          petCount={pets.length}
          verifiedPetCount={verifiedPetCount}
          completedMatches={completedMatches}
          onPressPets={() => router.navigate('/my-pets')}
        />

        <Text style={styles.sectionLabel}>{t('profile.trustTitle')}</Text>
        <View style={styles.group}>
          <ProfileRow
            icon="call-outline"
            title={t('profile.phoneLabel')}
            subtitle={profile.phone || t('profile.phoneNotSet')}
            onPress={profile.phone ? undefined : openEdit}
          />
          <ProfileRow
            divider
            icon="shield-checkmark-outline"
            title={t('profile.ownerDocs')}
            subtitle={t('profile.ownerDocsHint', { count: verifiedPetCount })}
            status={
              profile.verifiedOwner ? t('profile.activeStatus') : t('profile.notVerifiedLabel')
            }
          />
          <ProfileRow
            divider
            icon="location-outline"
            iconVariant="secondary"
            title={t('profile.discoveryArea')}
            subtitle={[profile.addressLine || profile.city, t('profile.discoveryAreaHint')]
              .filter(Boolean)
              .join(' · ')}
            onPress={openEdit}
          />
          <ProfileRow
            divider
            icon="notifications-outline"
            iconVariant="secondary"
            title={t('profile.alertsTitle')}
            subtitle={t('profile.alertsHint')}
            trailing={
              <Switch
                accessibilityLabel={t('profile.alertsTitle')}
                value={profile.matchAlerts}
                onValueChange={(next) => setMatchAlerts.mutate(next)}
              />
            }
          />
          <ProfileRow
            divider
            icon="heart-outline"
            iconVariant="heart"
            title={t('profile.savedShortlist')}
            subtitle={t('profile.savedCount', { count: favoriteIds?.length ?? 0 })}
            onPress={() => router.push('/favorites')}
          />
        </View>

        <LanguageSelector />

        <ReviewsList userId={profile.id} />

        <Notice message={t('profile.safetyNotice')} />

        <PressableSurface
          style={styles.signOut}
          onPress={signOut}
          accessibilityRole="button"
          accessibilityLabel={t('profile.signOutAction')}
        >
          <Icon name="log-out-outline" size={16} variant="heart" />
          <Text style={styles.signOutText}>{t('profile.signOutAction')}</Text>
        </PressableSurface>

        <Button
          title={t('profile.deleteAccountAction')}
          variant="decline"
          fullWidth
          onPress={() => setIsDeleteDialogVisible(true)}
        />
      </ScrollView>

      <EditProfileSheet
        visible={isEditOpen}
        profile={profile}
        onDismiss={() => setIsEditOpen(false)}
      />
      <DeleteAccountDialog
        visible={isDeleteDialogVisible}
        onDismiss={() => setIsDeleteDialogVisible(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create((theme) => ({
  content: {
    gap: vs(14),
    paddingTop: vs(12),
  },
  edit: {
    minHeight: vs(40),
    paddingHorizontal: hs(14),
    borderRadius: 999,
    borderColor: theme.colors.border.subtle,
  },
  sectionLabel: {
    paddingHorizontal: hs(4),
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.text.subtle,
  },
  group: {
    overflow: 'hidden' as const,
    borderRadius: hs(16),
    borderWidth: 1,
    borderColor: theme.colors.border.subtle,
    backgroundColor: theme.colors.background.surface,
    shadowColor: theme.colors.shadow.color,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.33,
    shadowRadius: 8,
    elevation: theme.colors.shadow.elevationSmall,
  },
  signOut: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: hs(8),
    height: vs(46),
    borderRadius: hs(16),
    borderWidth: 1,
    borderColor: theme.colors.border.subtle,
    backgroundColor: theme.colors.background.surface,
    shadowColor: theme.colors.shadow.color,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.33,
    shadowRadius: 8,
    elevation: theme.colors.shadow.elevationSmall,
  },
  signOutText: {
    fontFamily: theme.fonts.semiBold,
    fontSize: rf(12),
    color: theme.colors.icon.heart,
  },
}));
