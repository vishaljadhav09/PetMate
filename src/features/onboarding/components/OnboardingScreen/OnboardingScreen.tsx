import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { Button, Loading, ScreenContainer, ScreenHeader } from '@/common/components';
import { signOut } from '@/features/auth/services/authService';
import { PetForm } from '@/features/pets/components/PetForm';
import { ProfileForm } from '@/features/profile/components/ProfileForm';
import { useMyProfile } from '@/features/profile/hooks/useProfile';
import { vs } from '@/theme/metrics';

export interface OnboardingScreenProps {
  step: 'profile' | 'pet';
  /** Ends onboarding, after the first pet was added or the user put it off. */
  onFinish: () => void;
}

export function OnboardingScreen({ step, onFinish }: OnboardingScreenProps) {
  const { t } = useTranslation();
  const { data: profile } = useMyProfile();

  const layout = (body: ReactElement, footer: ReactElement) => (
    <ScreenContainer contentWidth="narrow" edges={['top', 'bottom']}>
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <ScreenHeader
          title={t(step === 'profile' ? 'onboarding.profileTitle' : 'onboarding.petTitle')}
          subtitle={t(step === 'profile' ? 'onboarding.profileSubtitle' : 'onboarding.petSubtitle')}
        />
        <ScrollView
          style={styles.fill}
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {body}
        </ScrollView>
        <View style={styles.footer}>
          {footer}
          <Button
            title={t(step === 'profile' ? 'profile.signOutAction' : 'onboarding.skip')}
            variant="ghost"
            fullWidth
            onPress={step === 'profile' ? signOut : onFinish}
          />
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );

  if (step === 'pet') {
    return (
      <PetForm mode="create" onSuccess={onFinish}>
        {layout}
      </PetForm>
    );
  }

  if (!profile) return <Loading fullScreen />;

  return (
    <ProfileForm profile={profile} requireCity submitLabel={t('onboarding.continue')}>
      {layout}
    </ProfileForm>
  );
}

const styles = StyleSheet.create(() => ({
  fill: {
    flex: 1,
  },
  body: {
    paddingVertical: vs(12),
  },
  footer: {
    gap: vs(4),
    paddingVertical: vs(8),
  },
}));
