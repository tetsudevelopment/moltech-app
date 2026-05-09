import { useRouter } from 'expo-router';
import { BatteryCharging, Bell, Check, Clock, MapPin, Wallet } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Modal } from '@/components/ui/Modal';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useTheme } from '@/hooks/ui/useTheme';
import { computeRentalStatus, useActiveRentalStore } from '@/stores/active-rental.store';
import { useRentalHistoryStore } from '@/stores/rental-history.store';

import type { Rental } from '@/data/rental-history';
import type { Theme } from '@/theme';

const PROCESSING_DURATION_MS = 3000;
const CHARGING_DURATION_MS = 2000;

function formatTime(epochMs: number): string {
  const d = new Date(epochMs);
  return [d.getHours(), d.getMinutes()].map((v) => String(v).padStart(2, '0')).join(':');
}

function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours === 0) return `${minutes}m`;
  return `${hours}h ${String(minutes).padStart(2, '0')}m`;
}

export default function ReciboFinalScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('devolverPowerbank');
  const router = useRouter();

  const rental = useActiveRentalStore((s) => s.rental);
  const endRental = useActiveRentalStore((s) => s.endRental);
  const addRentalToHistory = useRentalHistoryStore((s) => s.addRental);

  // Snapshot the final status ONCE on mount. After endRental() runs, the
  // store goes null and the receipt would lose its data — the memo + empty
  // deps freeze the snapshot for the lifetime of this screen.
  const finalStatus = useMemo(() => {
    if (rental === null) return null;
    return computeRentalStatus(rental, Date.now());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Same snapshot trick for the rental data itself.
  const frozenRental = useMemo(() => rental, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [stage, setStage] = useState<'processing' | 'charging' | 'done'>('processing');

  useEffect(() => {
    if (frozenRental === null || finalStatus === null) return undefined;

    const hasExtra = finalStatus.extraCost > 0;

    const processingTimer = setTimeout(() => {
      if (hasExtra) {
        setStage('charging');
      } else {
        setStage('done');
      }
    }, PROCESSING_DURATION_MS);

    return () => clearTimeout(processingTimer);
  }, [frozenRental, finalStatus]);

  useEffect(() => {
    if (stage !== 'charging') return undefined;
    const chargingTimer = setTimeout(() => {
      setStage('done');
    }, CHARGING_DURATION_MS);
    return () => clearTimeout(chargingTimer);
  }, [stage]);

  // When stage becomes 'done', persist to history and clear active rental.
  // Runs exactly once when the transition fires.
  useEffect(() => {
    if (stage !== 'done') return;
    if (frozenRental === null || finalStatus === null) return;

    const startedAtIso = new Date(frozenRental.startedAt).toISOString();
    const endedAtIso = new Date(
      frozenRental.startedAt + finalStatus.elapsedSeconds * 1000,
    ).toISOString();

    // Snapshot the station from the active-rental record (captured at
    // startRental). returnStation === pickupStation for now (return-
    // at-different-station flow is not yet implemented; when it lands
    // this is the line to update).
    const station = {
      id: frozenRental.stationId,
      name: frozenRental.stationName,
      address: frozenRental.stationAddress ?? '',
      latitude: frozenRental.stationLatitude ?? 0,
      longitude: frozenRental.stationLongitude ?? 0,
    };

    const extraCharges =
      finalStatus.extraCost > 0
        ? [{ labelKey: 'overdue' as const, amount: finalStatus.extraCost }]
        : undefined;

    const rentalEntry: Rental = {
      id: frozenRental.rentalId,
      status: 'completed',
      startedAt: startedAtIso,
      endedAt: endedAtIso,
      pickupStation: station,
      returnStation: station,
      hourlyRate: frozenRental.tarifaPorHora,
      hoursCharged: frozenRental.contractedHours,
      subtotal: frozenRental.fixedCost,
      ...(extraCharges ? { extraCharges } : {}),
      total: finalStatus.totalCost,
      // Payment method is not yet wired through the active-rental flow
      // (no checkout step persists the card used). For the demo we use
      // a placeholder; when the real payment flow lands this should
      // come from the actual transaction.
      paymentMethod: { brand: 'visa', last4: '4242' },
    };

    addRentalToHistory(rentalEntry);
    endRental();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  const handleBackToHome = () => {
    router.replace('/(tabs)');
  };

  if (frozenRental === null || finalStatus === null) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>No hay datos del alquiler para mostrar.</Text>
          <PrimaryButton label="Volver al inicio" onPress={handleBackToHome} />
        </View>
      </SafeAreaView>
    );
  }

  if (stage === 'processing') {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Modal
          visible
          onClose={() => undefined}
          title={t('processing.title')}
          message={t('processing.message')}
        />
      </SafeAreaView>
    );
  }

  if (stage === 'charging') {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Modal
          visible
          onClose={() => undefined}
          title={t('charging.title')}
          message={t('charging.message', {
            amount: finalStatus.extraCost.toLocaleString('es-CO'),
          })}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerSide} />
        <View style={styles.logoBox}>
          <MoltechLogo width={120} height={36} />
        </View>
        <View style={styles.headerSide}>
          <Pressable hitSlop={12} accessibilityRole="button" accessibilityLabel="Notificaciones">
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
          <Text style={styles.title}>{t('receipt.title')}</Text>
          <Text style={styles.subtitle}>{t('receipt.subtitle')}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>{t('receipt.summary')}</Text>
          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <View style={styles.detailLeft}>
              <MapPin size={20} color={theme.colors.bg.brand} />
              <Text style={styles.detailLabel}>{t('receipt.station')}</Text>
            </View>
            <Text style={styles.detailValue}>{frozenRental.stationName}</Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailLeft}>
              <BatteryCharging size={20} color={theme.colors.bg.brand} />
              <Text style={styles.detailLabel}>{t('receipt.powerbank')}</Text>
            </View>
            <Text style={styles.detailValue}>#{frozenRental.powerbankCode}</Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailLeft}>
              <Clock size={20} color={theme.colors.bg.brand} />
              <Text style={styles.detailLabel}>{t('receipt.startTime')}</Text>
            </View>
            <Text style={styles.detailValue}>{formatTime(frozenRental.startedAt)}</Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailLeft}>
              <Clock size={20} color={theme.colors.bg.brand} />
              <Text style={styles.detailLabel}>{t('receipt.endTime')}</Text>
            </View>
            <Text style={styles.detailValue}>
              {formatTime(frozenRental.startedAt + finalStatus.elapsedSeconds * 1000)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailLeft}>
              <Clock size={20} color={theme.colors.bg.brand} />
              <Text style={styles.detailLabel}>{t('receipt.totalDuration')}</Text>
            </View>
            <Text style={styles.detailValue}>{formatDuration(finalStatus.elapsedSeconds)}</Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailLeft}>
              <Wallet size={20} color={theme.colors.bg.brand} />
              <Text style={styles.detailLabel}>{t('receipt.rate')}</Text>
            </View>
            <Text style={styles.detailValue}>
              ${frozenRental.tarifaPorHora.toLocaleString('es-CO')} {t('receipt.currency')}
              {t('receipt.rateSuffix')}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>{t('receipt.costBreakdown')}</Text>
          <View style={styles.divider} />

          <View style={styles.costRow}>
            <Text style={styles.costLabel}>{t('receipt.fixedCost')}</Text>
            <Text style={styles.costValue}>
              ${frozenRental.fixedCost.toLocaleString('es-CO')} {t('receipt.currency')}
            </Text>
          </View>

          {finalStatus.phase === 'grace' || finalStatus.phase === 'overdue' ? (
            <View style={styles.costRow}>
              <Text style={styles.costLabel}>{t('receipt.graceTime')}</Text>
              <Text style={styles.costValueGrace}>{t('receipt.graceFree')}</Text>
            </View>
          ) : null}

          {finalStatus.extraCost > 0 ? (
            <View style={styles.costRow}>
              <Text style={styles.costLabelExtra}>{t('receipt.extraCost')}</Text>
              <Text style={styles.costValueExtra}>
                +${finalStatus.extraCost.toLocaleString('es-CO')} {t('receipt.currency')}
              </Text>
            </View>
          ) : null}

          <View style={styles.divider} />
          <View style={styles.costRow}>
            <Text style={styles.totalLabel}>{t('receipt.totalFinal')}</Text>
            <Text style={styles.totalValue}>
              ${finalStatus.totalCost.toLocaleString('es-CO')} {t('receipt.currency')}
            </Text>
          </View>
        </View>

        <PrimaryButton label={t('receipt.backToHome')} onPress={handleBackToHome} />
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
    loadingContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing[5],
      gap: theme.spacing[3],
    },
    loadingText: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
    scroll: {
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[5],
      gap: theme.spacing[5],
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
    card: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      padding: theme.spacing[4],
      gap: theme.spacing[3],
    },
    cardLabel: {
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
    costValueGrace: {
      ...theme.typography.body.sm,
      color: theme.colors.status.success,
    },
    costLabelExtra: {
      ...theme.typography.body.md,
      color: theme.colors.text.brand,
    },
    costValueExtra: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.brand,
    },
    totalLabel: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
    },
    totalValue: {
      ...theme.typography.heading.md,
      color: theme.colors.text.brand,
    },
  });
}
