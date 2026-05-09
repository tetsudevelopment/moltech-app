import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  BatteryCharging,
  Bell,
  Check,
  Clock,
  Map as MapIcon,
  TrendingUp,
  Wallet,
} from 'lucide-react-native';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { MOCK_STATIONS } from '@/data/stations';
import { useTheme } from '@/hooks/ui/useTheme';
import { useActiveRentalStore } from '@/stores/active-rental.store';

import type { Theme } from '@/theme';

const DEFAULT_POWERBANK_CODE = 'MT-8842';
const DEFAULT_POWERBANK_ID = 'pb-001';
const DEFAULT_RATE_COP = 5000;
const DEFAULT_HOURS = 2;
const DEFAULT_TOTAL_COST = 10000;

export default function ReciboScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('recibo');
  const router = useRouter();

  const params = useLocalSearchParams<{
    stationId?: string;
    powerbankId?: string;
    hours?: string;
    totalCost?: string;
    tarifaPorHora?: string;
  }>();

  // Compute the start time once on mount: real timestamp of payment
  // completion. The screen is one-shot so this never needs to refresh.
  const startTime = useMemo(() => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }, []);

  const startRental = useActiveRentalStore((s) => s.startRental);

  const powerbankCode = params.powerbankId ?? DEFAULT_POWERBANK_CODE;
  const tarifaPorHoraNum = Number(params.tarifaPorHora ?? String(DEFAULT_RATE_COP));

  // Create the active rental record on mount. The receipt is reached only
  // once per checkout (the modal "Validando cobro..." resolves and then
  // pushes here), so we don't need a guard against double-create.
  useEffect(() => {
    if (params.stationId === undefined) return;
    const station = MOCK_STATIONS.find((s) => s.id === params.stationId);
    startRental({
      stationId: params.stationId,
      stationName: station?.nombre ?? 'Estación',
      // MOCK_STATIONS doesn't carry a street address — `zona` is the
      // closest contextual label (e.g. "Chapinero") and reads better
      // than an empty string in the rental detail. When stations gain
      // real addresses, swap to station?.address.
      stationAddress: station?.zona ?? '',
      stationLatitude: station?.latitude ?? 0,
      stationLongitude: station?.longitude ?? 0,
      powerbankId: DEFAULT_POWERBANK_ID,
      powerbankCode,
      contractedHours: Number(params.hours ?? String(DEFAULT_HOURS)),
      tarifaPorHora: tarifaPorHoraNum,
      fixedCost: Number(params.totalCost ?? String(DEFAULT_TOTAL_COST)),
    });
    // Run once on mount; subsequent renders shouldn't re-create the rental.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
          <Pressable
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t('header.notifications')}
          >
            <Bell size={24} color={theme.colors.icon.default} />
          </Pressable>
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
