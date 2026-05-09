import { useRouter } from 'expo-router';
import { Bell, CreditCard, History, MapPin, QrCode } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionCard } from '@/components/feature/ActionCard';
import { ActiveRentalBanner } from '@/components/feature/ActiveRentalBanner';
import { HowItWorksSection } from '@/components/feature/HowItWorksSection';
import { PromoBanner } from '@/components/feature/PromoBanner';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { useTheme } from '@/hooks/ui/useTheme';
import { useCurrentUser } from '@/queries/auth.queries';

import type { Theme } from '@/theme';

const ICON_SIZE_LARGE = 32;
const ICON_SIZE_SMALL = 24;

export default function HomeScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('home');
  const router = useRouter();

  const user = useCurrentUser();
  const [bannerVisible, setBannerVisible] = useState(true);

  const userName = user?.nombres ?? 'Usuario';

  const navigateToEscanear = () => {
    router.push('/(tabs)/escanear');
  };

  const navigateToPagos = () => {
    router.push('/(tabs)/pagos');
  };

  const navigateToHistory = () => {
    router.push({
      pathname: '/(tabs)/rental-history',
      params: { from: 'inicio' },
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerSide} />
        <MoltechLogo width={150} height={50} />
        <View style={styles.headerSide}>
          <Pressable
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t('header.notifications')}
          >
            <Bell size={24} color={theme.colors.icon.default} />
          </Pressable>
        </View>
      </View>

      <View style={styles.bannerWrapper}>
        <PromoBanner visible={bannerVisible} onClose={() => setBannerVisible(false)} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.greetingSection}>
          <Text style={styles.greeting}>{t('greeting', { name: userName })}</Text>
          <Text style={styles.subtitle}>{t('subtitle')}</Text>
        </View>

        <ActiveRentalBanner />

        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>{t('quickActions.title')}</Text>

          <View style={styles.row}>
            <ActionCard
              variant="large"
              icon={
                <QrCode size={ICON_SIZE_LARGE} color={theme.colors.text.inverse} strokeWidth={2} />
              }
              label={t('quickActions.scan')}
              onPress={navigateToEscanear}
            />
            <ActionCard
              variant="large"
              icon={
                <MapPin size={ICON_SIZE_LARGE} color={theme.colors.text.inverse} strokeWidth={2} />
              }
              label={t('quickActions.stations')}
              onPress={navigateToEscanear}
            />
          </View>

          <View style={styles.row}>
            <ActionCard
              variant="small"
              icon={
                <History size={ICON_SIZE_SMALL} color={theme.colors.text.inverse} strokeWidth={2} />
              }
              label={t('quickActions.history')}
              onPress={navigateToHistory}
            />
            <ActionCard
              variant="small"
              icon={
                <CreditCard
                  size={ICON_SIZE_SMALL}
                  color={theme.colors.text.inverse}
                  strokeWidth={2}
                />
              }
              label={t('quickActions.payments')}
              onPress={navigateToPagos}
            />
          </View>
        </View>

        <HowItWorksSection />
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: theme.colors.bg.canvas,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[2],
      backgroundColor: theme.colors.bg.surface,
    },
    headerSide: {
      width: 40,
      alignItems: 'flex-end',
    },
    bannerWrapper: {
      paddingHorizontal: theme.spacing[4],
      paddingTop: theme.spacing[3],
    },
    scroll: {
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[4],
      gap: theme.spacing[5],
    },
    greetingSection: {
      gap: theme.spacing[1],
    },
    greeting: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
    },
    subtitle: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    actionsSection: {
      gap: theme.spacing[3],
    },
    sectionTitle: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
      letterSpacing: 0.5,
    },
    row: {
      flexDirection: 'row',
      gap: theme.spacing[3],
    },
  });
}
