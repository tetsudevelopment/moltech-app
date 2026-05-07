import { useRouter } from 'expo-router';
import {
  BatteryCharging,
  Bell,
  Clock,
  Home,
  RotateCcw,
  TriangleAlert,
  Wallet,
} from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Modal } from '@/components/ui/Modal';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useTheme } from '@/hooks/ui/useTheme';
import { computeRentalStatus, useActiveRentalStore } from '@/stores/active-rental.store';

import type { Theme } from '@/theme';

const TICK_INTERVAL_MS = 1000;

function formatHHMMSS(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((v) => String(v).padStart(2, '0')).join(':');
}

function formatTime(epochMs: number): string {
  const d = new Date(epochMs);
  return [d.getHours(), d.getMinutes()].map((v) => String(v).padStart(2, '0')).join(':');
}

export default function AlquilerActivoScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('alquilerActivo');
  const router = useRouter();

  const rental = useActiveRentalStore((s) => s.rental);
  const [now, setNow] = useState(Date.now());
  const [comingSoonVisible, setComingSoonVisible] = useState(false);

  // Tick every second to refresh the countdown / extra-cost.
  useEffect(() => {
    if (rental === null) return undefined;
    const interval = setInterval(() => {
      setNow(Date.now());
    }, TICK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [rental]);

  const status = useMemo(() => {
    if (rental === null) return null;
    return computeRentalStatus(rental, now);
  }, [rental, now]);

  const handleReturn = () => {
    setComingSoonVisible(true);
  };

  const handleBackHome = () => {
    router.push('/(tabs)');
  };

  const handleSearchStation = () => {
    router.push('/(tabs)/escanear');
  };

  if (rental === null || status === null) {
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

        <View style={styles.emptyContainer}>
          <BatteryCharging size={64} color={theme.colors.text.secondary} />
          <Text style={styles.emptyTitle}>{t('empty.title')}</Text>
          <Text style={styles.emptyMessage}>{t('empty.message')}</Text>
          <PrimaryButton label={t('empty.cta')} onPress={handleSearchStation} />
        </View>
      </SafeAreaView>
    );
  }

  const isOverdue = status.phase === 'overdue';
  const isGrace = status.phase === 'grace';

  const phaseLabel = isOverdue
    ? t('phase.overdue.label')
    : isGrace
      ? t('phase.grace.label')
      : t('phase.normal.label');

  const phaseSubtitle = isOverdue
    ? t('phase.overdue.subtitle')
    : isGrace
      ? t('phase.grace.subtitle')
      : t('phase.normal.endsAt', {
          hours: rental.contractedHours,
          time: formatTime(status.expectedEndTime),
        });

  const timerSeconds = isOverdue ? status.overdueMinutes * 60 : status.remainingSeconds;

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
        <View style={styles.titleSection}>
          <Text style={styles.title}>{t('title')}</Text>
          <Text style={styles.stationName}>📍 {rental.stationName}</Text>
        </View>

        <View
          style={[
            styles.timerCard,
            isOverdue && styles.timerCardOverdue,
            isGrace && styles.timerCardGrace,
          ]}
        >
          <Text
            style={[
              styles.phaseLabel,
              isOverdue && styles.phaseLabelOnDark,
              isGrace && styles.phaseLabelOnDark,
            ]}
          >
            {isOverdue ? '+ ' : ''}
            {phaseLabel}
          </Text>
          <Text
            style={[styles.timer, isOverdue && styles.timerOnDark, isGrace && styles.timerOnDark]}
          >
            {formatHHMMSS(timerSeconds)}
          </Text>
          <Text
            style={[
              styles.phaseSubtitle,
              isOverdue && styles.phaseSubtitleOnDark,
              isGrace && styles.phaseSubtitleOnDark,
            ]}
          >
            {phaseSubtitle}
          </Text>
        </View>

        <View style={styles.costCard}>
          <View style={styles.costRow}>
            <Text style={styles.costLabel}>{t('cost.fixedLabel')}</Text>
            <Text style={styles.costValue}>
              ${rental.fixedCost.toLocaleString('es-CO')} {t('cost.currency')}
            </Text>
          </View>
          {isOverdue ? (
            <>
              <View style={styles.costRow}>
                <Text style={styles.costLabelExtra}>{t('cost.extraLabel')}</Text>
                <Text style={styles.costValueExtra}>
                  +${status.extraCost.toLocaleString('es-CO')} {t('cost.currency')}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.costRow}>
                <Text style={styles.costLabelTotal}>{t('cost.totalLabel')}</Text>
                <Text style={styles.costValueTotal}>
                  ${status.totalCost.toLocaleString('es-CO')} {t('cost.currency')}
                </Text>
              </View>
            </>
          ) : null}
        </View>

        <View style={styles.detailsCard}>
          <Text style={styles.detailsTitle}>{t('details.title')}</Text>
          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <View style={styles.detailLeft}>
              <BatteryCharging size={20} color={theme.colors.bg.brand} />
              <Text style={styles.detailLabel}>{t('details.powerbank')}</Text>
            </View>
            <Text style={styles.detailValue}>#{rental.powerbankCode}</Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailLeft}>
              <Clock size={20} color={theme.colors.bg.brand} />
              <Text style={styles.detailLabel}>{t('details.startTime')}</Text>
            </View>
            <Text style={styles.detailValue}>{formatTime(rental.startedAt)}</Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailLeft}>
              <Wallet size={20} color={theme.colors.bg.brand} />
              <Text style={styles.detailLabel}>{t('details.rate')}</Text>
            </View>
            <Text style={styles.detailValue}>
              ${rental.tarifaPorHora.toLocaleString('es-CO')} {t('cost.currency')}
              {t('details.rateSuffix')}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailLeft}>
              <Home size={20} color={theme.colors.bg.brand} />
              <Text style={styles.detailLabel}>{t('details.duration')}</Text>
            </View>
            <Text style={styles.detailValue}>
              {t('details.durationValue', { count: rental.contractedHours })}
            </Text>
          </View>
        </View>

        <View style={styles.warningCard}>
          <TriangleAlert size={20} color={theme.colors.bg.brand} />
          <Text style={styles.warningText}>{t('warning')}</Text>
        </View>

        <PrimaryButton
          label={t('actions.return')}
          onPress={handleReturn}
          leftIcon={<RotateCcw size={20} color={theme.colors.text.inverse} />}
        />

        <Pressable
          onPress={handleBackHome}
          accessibilityRole="button"
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.btnPressed]}
        >
          <Text style={styles.secondaryButtonText}>{t('actions.backHome')}</Text>
        </Pressable>
      </ScrollView>

      <Modal
        visible={comingSoonVisible}
        onClose={() => setComingSoonVisible(false)}
        title={t('comingSoon.title')}
        message={t('comingSoon.message')}
        primaryAction={{
          label: t('comingSoon.ok'),
          onPress: () => setComingSoonVisible(false),
        }}
      />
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
      paddingVertical: theme.spacing[4],
      gap: theme.spacing[4],
    },
    titleSection: {
      gap: theme.spacing[1],
    },
    title: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
    },
    stationName: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    timerCard: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      padding: theme.spacing[5],
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    timerCardGrace: {
      backgroundColor: theme.colors.bg.brand,
      borderColor: theme.colors.bg.brand,
    },
    timerCardOverdue: {
      backgroundColor: theme.palette.secondary[1000],
      borderColor: theme.palette.secondary[1000],
    },
    phaseLabel: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
      letterSpacing: 0.5,
    },
    phaseLabelOnDark: {
      color: theme.colors.text.inverse,
      opacity: 0.85,
    },
    timer: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.brand,
      fontVariant: ['tabular-nums'],
      fontSize: 48,
      lineHeight: 56,
    },
    timerOnDark: {
      color: theme.colors.text.inverse,
    },
    phaseSubtitle: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
    phaseSubtitleOnDark: {
      color: theme.colors.text.inverse,
      opacity: 0.85,
    },
    costCard: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      padding: theme.spacing[4],
      gap: theme.spacing[3],
    },
    costRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    costLabel: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    costValue: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    costLabelExtra: {
      ...theme.typography.body.md,
      color: theme.colors.text.brand,
    },
    costValueExtra: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.brand,
    },
    costLabelTotal: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    costValueTotal: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.brand,
    },
    detailsCard: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      padding: theme.spacing[4],
      gap: theme.spacing[3],
    },
    detailsTitle: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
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
    detailLabel: {
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
    },
    detailValue: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    warningCard: {
      flexDirection: 'row',
      gap: theme.spacing[3],
      backgroundColor: theme.colors.bg.surface,
      padding: theme.spacing[4],
      borderRadius: theme.radii.lg,
      borderLeftWidth: 4,
      borderLeftColor: theme.colors.bg.brand,
    },
    warningText: {
      flex: 1,
      ...theme.typography.body.sm,
      color: theme.colors.text.primary,
      lineHeight: 20,
    },
    secondaryButton: {
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radii.md,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      alignItems: 'center',
      backgroundColor: theme.colors.bg.surface,
    },
    secondaryButtonText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    btnPressed: { opacity: 0.85 },
    emptyContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing[5],
      gap: theme.spacing[3],
    },
    emptyTitle: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
      textAlign: 'center',
    },
    emptyMessage: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
  });
}
