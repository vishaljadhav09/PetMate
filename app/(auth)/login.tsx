import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Button, ScreenContainer, Text } from '@/common/components';
import { env } from '@/config/env';
import { signInWithGoogle } from '@/features/auth/services/authService';
import LOGO_DARK from '../../assets/logo-mark-dark.png';
import LOGO_LIGHT from '../../assets/logo-mark.png';

function getGoogleSignInErrorDetails(error: unknown): string {
  if (error instanceof Error) {
    const code =
      'code' in error && (typeof error.code === 'string' || typeof error.code === 'number')
        ? ` [${error.code}]`
        : '';
    return `${error.name}${code}: ${error.message}`;
  }

  return typeof error === 'string' ? error : 'Unknown error';
}

export default function LoginScreen() {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      if (env.appEnv === 'staging') {
        console.error('[Google sign-in]', getGoogleSignInErrorDetails(error));
      }
      Toast.show({ type: 'error', text1: t('auth.signInFailed') });
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <View className="flex-1 justify-between py-8">
        <View className="flex-row items-center gap-3">
          <Image
            source={theme.colors.mode === 'dark' ? LOGO_DARK : LOGO_LIGHT}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text variant="h1" color="accent" className="text-3xl">
            {t('auth.brandName')}
          </Text>
        </View>

        <View className="gap-3">
          <Text variant="h1" className="text-3xl">
            {t('auth.welcomeTitle')}
          </Text>
          <Text variant="body" color="secondary">
            {t('auth.welcomeSubtitle')}
          </Text>
        </View>

        <Button
          title={t('auth.continueWithGoogle')}
          size="lg"
          fullWidth
          loading={isSigningIn}
          onPress={handleGoogleSignIn}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 56,
    height: 56,
  },
});
