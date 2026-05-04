import { useRouter } from 'expo-router';
import { CheckCircle2 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { lightTheme } from '@/theme';

import type { Theme } from '@/theme';

const SUCCESS_ICON_SIZE = 80;

export default function RegisterSuccessScreen() {
  const theme = lightTheme;
  const styles = createStyles(theme);
  const { t } = useTranslation();
  const router = useRouter();

  const navigateToLogin = () => {
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <MoltechLogo />
        </View>

        <View style={styles.content}>
          <View style={styles.iconWrapper}>
            <CheckCircle2
              size={SUCCESS_ICON_SIZE}
              color={theme.colors.status.success}
              strokeWidth={1.5}
            />
          </View>
          <Text style={styles.title}>{t('registerSuccess.title', { ns: 'auth' })}</Text>
          <Text style={styles.message}>{t('registerSuccess.message', { ns: 'auth' })}</Text>
        </View>

        <PrimaryButton
          theme={theme}
          label={t('registerSuccess.loginButton', { ns: 'auth' })}
          onPress={navigateToLogin}
        />
      </View>
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: theme.colors.bg.canvas,
    },
    container: {
      flex: 1,
      paddingHorizontal: theme.spacing[5],
      paddingVertical: theme.spacing[6],
      justifyContent: 'space-between',
    },
    header: {
      alignItems: 'center',
    },
    content: {
      alignItems: 'center',
      gap: theme.spacing[4],
      paddingHorizontal: theme.spacing[3],
    },
    iconWrapper: {
      marginBottom: theme.spacing[2],
    },
    title: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
      textAlign: 'center',
    },
    message: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
  });
}
