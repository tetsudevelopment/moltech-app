import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  BatteryCharging,
  Check,
  Clock,
  Map as MapIcon,
  TrendingUp,
  Wallet,
} from 'lucide-react-native';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NotificationBellButton } from '@/components/feature/NotificationBellButton';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

// TECH DEBT: recibo.tsx is no longer the primary post-rental screen.
// The real rental flow (configurar-alquiler onSuccess) navigates directly to
// alquiler-activo and writes the store there. This screen is kept registered
// in the router layout to avoid breaking any remaining deep links; it can be
// removed in a future cleanup PR once confirmed unreachable.

export default function ReciboScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('recibo');
  const router = useRouter();

  const params = useLocalSearchParams<{
    powerbankId?: string;
    tarifaPorHora?: string;
  }>();

  // Compute the start time once on mount for display purposes only.
  const startTime = useMemo(() => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }, []);

  const powerbankCode = params.powerbankId ?? '';
  const tarifaPorHoraNum = Number(params.tarifaPorHora ?? '0');

  const handleViewStatus = () => {
    router.push('/(tabs)/alquiler-activo');
  };

  const handleBackToMap = () => {
    router.push('/(tabs)/escanear');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerSide} />
        <View style={styles.logoBox}>
          <MoltechLogo width={120} height={36} />
        </View>
        <View style={styles.headerSide}>
          <NotificationBellButton />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.iconWrapper}>
          <View style={styles.successIconBox}>
            <View style={styles.successIconCircle}>
              <Check size={36} color={theme.colors.bg.brand} strokeWidth={3} />
            </View>
          </View>
        </View>

        <View style={styles.titleSection}>
          <Text style={styles.title}>{t('title')}</Text>
          <Text style={styles.subtitle}>{t('subtitle')}</Text>
        </View>

        <View style={styles.detailsCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardLabel}>{t('serviceState.label')}</Text>
            <View style={styles.activeBadge}>
              <Text style={styles.activeBadgeText}>{t('serviceState.active')}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <View style={styles.detailLeft}>
              <BatteryCharging size={20} color={theme.colors.bg.brand} />
              <Text style={styles.detailLabel}>{t('details.powerbankId')}</Text>
            </View>
            <Text style={styles.detailValue}>#{powerbankCode}</Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailLeft}>
              <View style={styles.iconCircle}>
                <Clock size={14} color={theme.colors.text.inverse} />
              </View>
              <Text style={styles.detailLabel}>{t('details.startTime')}</Text>
            </View>
            <Text style={styles.detailValue}>{startTime}</Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailLeft}>
              <View style={styles.iconCircle}>
                <Wallet size={14} color={theme.colors.text.inverse} />
              </View>
              <Text style={styles.detailLabel}>{t('details.rate')}</Text>
            </View>
            <Text style={styles.detailValueAccent}>
              ${tarifaPorHoraNum.toLocaleString('es-CO')} COP{' '}
              <Text style={styles.detailValueSuffix}>{t('details.rateSuffix')}</Text>
            </Text>
          </View>
        </View>

        <Pressable
          onPress={handleViewStatus}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.actionButton,
            styles.primaryAction,
            pressed && styles.btnPressed,
          ]}
        >
          <Text style={styles.primaryActionText}>{t('actions.viewStatus')}</Text>
          <TrendingUp size={20} color={theme.colors.text.inverse} />
        </Pressable>

        <Pressable
          onPress={handleBackToMap}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.actionButton,
            styles.secondaryAction,
            pressed && styles.btnPressed,
          ]}
        >
          <Text style={styles.secondaryActionText}>{t('actions.backToMap')}</Text>
          <MapIcon size={20} color={theme.colors.text.inverse} />
        </Pressable>

        <View style={styles.footerNote}>
          <View style={styles.footerDot} />
          <Text style={styles.footerText}>{t('footer')}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.colors.bg.canvas },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[2],
      backgroundColor: theme.colors.bg.surface,
    },
    headerSide: { width: 40, alignItems: 'flex-end' },
    logoBox: { flex: 1, alignItems: 'center' },
    scroll: {
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[5],
      gap: theme.spacing[5],
      alignItems: 'stretch',
    },
    iconWrapper: {
      alignItems: 'center',
      paddingTop: theme.spacing[3],
    },
    successIconBox: {
      width: 100,
      height: 100,
      borderRadius: theme.radii.lg,
      backgroundColor: theme.colors.bg.brand,
      alignItems: 'center',
      justifyContent: 'center',
    },
    successIconCircle: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: theme.colors.text.inverse,
      alignItems: 'center',
      justifyContent: 'center',
    },
    titleSection: {
      gap: theme.spacing[2],
      alignItems: 'center',
      paddingHorizontal: theme.spacing[3],
    },
    title: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
      textAlign: 'center',
    },
    subtitle: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      textAlign: 'center',
      lineHeight: 22,
    },
    detailsCard: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      padding: theme.spacing[4],
      gap: theme.spacing[3],
    },
    cardHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    cardLabel: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
      letterSpacing: 0.5,
    },
    activeBadge: {
      backgroundColor: theme.colors.status.successTint,
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[1],
      borderRadius: theme.radii.full,
    },
    activeBadgeText: {
      ...theme.typography.label.sm,
      color: theme.colors.status.successDark,
      letterSpacing: 0.5,
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.border.default,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    detailLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    iconCircle: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: theme.colors.bg.brand,
      alignItems: 'center',
      justifyContent: 'center',
    },
    detailLabel: {
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
    },
    detailValue: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    detailValueAccent: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.brand,
    },
    detailValueSuffix: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[2],
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radii.md,
    },
    primaryAction: {
      backgroundColor: theme.colors.bg.brand,
    },
    secondaryAction: {
      backgroundColor: theme.palette.secondary[1000],
    },
    primaryActionText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
    },
    secondaryActionText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
    },
    btnPressed: {
      opacity: 0.85,
    },
    footerNote: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[2],
      paddingVertical: theme.spacing[2],
    },
    footerDot: {
      width: 16,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors.border.default,
    },
    footerText: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
      letterSpacing: 0.5,
    },
  });
}
