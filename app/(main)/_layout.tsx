import { Stack } from 'expo-router';
import { useUnistyles } from 'react-native-unistyles';
import { Loading, ScreenContainer } from '@/common/components';
import { OnboardingScreen } from '@/features/onboarding/components/OnboardingScreen';
import { useOnboarding } from '@/features/onboarding/hooks/useOnboarding';

/** Routes drawn as bottom sheets over the current tab. */
const sheetOptions = {
  presentation: 'transparentModal',
  animation: 'none',
  contentStyle: { backgroundColor: 'transparent' },
} as const;

export default function MainLayout() {
  const { theme } = useUnistyles();
  const onboarding = useOnboarding();

  if (onboarding.step === 'loading') {
    return (
      <ScreenContainer>
        <Loading fullScreen />
      </ScreenContainer>
    );
  }

  // A first-time user sets up their profile, then a pet, before reaching the tabs.
  if (onboarding.step !== 'done') {
    return <OnboardingScreen step={onboarding.step} onFinish={onboarding.finish} />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background.app },
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="pet/[id]" options={sheetOptions} />
      <Stack.Screen name="pet/new" options={sheetOptions} />
      <Stack.Screen name="pet/[id]/edit" options={sheetOptions} />
    </Stack>
  );
}
