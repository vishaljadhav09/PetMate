import { Stack } from 'expo-router';
import { useUnistyles } from 'react-native-unistyles';

/** Routes drawn as bottom sheets over the current tab. */
const sheetOptions = {
  presentation: 'transparentModal',
  animation: 'none',
  contentStyle: { backgroundColor: 'transparent' },
} as const;

export default function MainLayout() {
  const { theme } = useUnistyles();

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
