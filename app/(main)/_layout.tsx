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

  return (
    <Stack
      // The navigator itself always stays mounted: replacing it while onboarding loads would lose
      // the screen a link or notification asked for. Each screen's content waits instead.
      screenLayout={({ children }) => {
        if (onboarding.step === 'done') return children;
        if (onboarding.step === 'loading') {
          return (
            <ScreenContainer>
              <Loading fullScreen />
            </ScreenContainer>
          );
        }
        // A first-time user sets up their profile, then a pet, before reaching the tabs.
        return <OnboardingScreen step={onboarding.step} onFinish={onboarding.finish} />;
      }}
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
