import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '@/common/components';
import { useMyProfile } from '../../hooks/useProfile';
import { styles } from './TopBar.styles';

/** Wordmark on the left, the signed-in owner's initials avatar and first name on the right. */
export function TopBar() {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: profile } = useMyProfile();
  const firstName = profile?.name.split(' ')[0];
  const initials = (profile?.name ?? '')
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <View style={styles.container}>
      <View style={styles.inner}>
        <View style={styles.wordmark}>
          <Text style={styles.wordmarkText}>
            {t('auth.brandName')}
            <Text style={[styles.wordmarkText, styles.wordmarkDot]}>.</Text>
          </Text>
        </View>
        {profile && (
          <Pressable
            onPress={() => router.navigate('/profile')}
            accessibilityRole="button"
            accessibilityLabel={`${t('tabs.profile')}, ${firstName}`}
          >
            <View style={styles.account}>
              <View style={styles.avatar} aria-hidden>
                <Text style={styles.initials}>{initials}</Text>
              </View>
              <Text style={styles.accountName}>{firstName}</Text>
            </View>
          </Pressable>
        )}
      </View>
    </View>
  );
}
