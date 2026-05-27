import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Clock, CreditCard, MapPin, TriangleAlert } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '@/api/error';
import { CouponInput } from '@/components/feature/CouponInput';
import { HourSelector } from '@/components/feature/HourSelector';
import { NotificationBellButton } from '@/components/feature/NotificationBellButton';
import { PaymentCardDisplay } from '@/components/feature/PaymentCardDisplay';
import { Modal } from '@/components/ui/Modal';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useTheme } from '@/hooks/ui/useTheme';
import { usePaymentMethods } from '@/queries/payment-methods.queries';
import { useCreateRental } from '@/queries/rentals.queries';
import { useStations } from '@/queries/stations.queries';
import { useActiveRentalStore } from '@/stores/active-rental.store';
import { adaptStation } from '@/utils/station-adapter';
import { UuidSchema } from '@/validators/common.schema';

import type { ActiveRental } from '@/stores/active-rental.store';
import type { Theme } from '@/theme';

const LATE_RETURN_PENALTY = 200000; // COP

export default function ConfigurarAlquilerScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('configurarAlquiler');
  const { t: tCommon } = useTranslation('common');
  const router = useRouter();

  const params = useLocalSearchParams<{
    stationId?: string;
    powerBankId?: string;
    powerBankCode?: string;
    idempotencyKey?: string;
  }>();

  const { data: stationsData } = useStations();
  const rawStation = stationsData?.find((s) => s.id === params.stationId) ?? null;
  const station = rawStation != null ? adaptStation(rawStation) : null;

  const { data: paymentMethods } = usePaymentMethods();
  // Prefer the default payment method; fall back to the first available one.
  const activePaymentMethod =
    paymentMethods?.find((pm) => pm.isDefault) ?? paymentMethods?.[0] ?? null;

  const startRental = useActiveRentalStore((s) => s.startRental);
  const { mutate: createRental, isPending } = useCreateRental();

  const [selectedHours, setSelectedHours] = useState(2);

  const tarifaPorHora = station?.precioPorHora ?? 0;
  const totalCost = selectedHours * tarifaPorHora;

  const handleBack = () => {
    router.push('/(tabs)/escanear');
  };

  const handleCouponApply = (_code: string) => {
    // Placeholder — coupon logic lands in a later block.
  };

  const handleCardPress = () => {
    // Placeholder — futuro: cambiar método de pago.
  };

  const handleSubmit = () => {
    if (station === null) return;

    // Guard: no payment methods available
    if (activePaymentMethod === null) {
      Alert.alert(tCommon('error'), t('errors.noPaymentMethod'));
      return;
    }

    const { powerBankId } = params;
    const { powerBankCode } = params;

    if (powerBankId === undefined || powerBankCode === undefined) {
      Alert.alert(tCommon('error'), t('errors.stationUnavailable'));
      return;
    }

    // Guard: idempotency key must be present and valid UUID v4 (minted at scan time).
    // Generating a fallback here would reintroduce the dedup bug — reject instead.
    const keyParseResult = UuidSchema.safeParse(params.idempotencyKey);
    if (!keyParseResult.success) {
      Alert.alert(tCommon('error'), t('errors.noScanSession'), [
        { text: tCommon('ok'), onPress: () => router.push('/(tabs)/escanear') },
      ]);
      return;
    }
    const idempotencyKey = keyParseResult.data;

    createRental(
      {
        body: {
          pickupStationId: station.id,
          powerBankId,
          paymentMethodId: activePaymentMethod.id,
          estimatedDurationHours: selectedHours,
        },
        idempotencyKey,
      },
      {
        onSuccess: (rental) => {
          // Map the backend rental response to the active rental store shape.
          const activeRental: ActiveRental = {
            rentalId: rental.id,
            stationId: station.id,
            stationName: station.nombre,
            stationAddress: station.zona ?? '',
            stationLatitude: station.latitude,
            stationLongitude: station.longitude,
            powerbankId: rental.powerBankId,
            powerbankCode: powerBankCode,
            startedAt: Date.parse(rental.startTime),
            contractedHours: rental.estimatedDurationHours,
            tarifaPorHora: Number(rental.hourlyRate),
            fixedCost: Number(rental.estimatedCost),
          };
          startRental(activeRental);
          router.push('/(tabs)/alquiler-activo');
        },
        onError: (error) => {
          if (error instanceof ApiError) {
            if (error.code === 'USER_HAS_ACTIVE_RENTAL') {
              Alert.alert(tCommon('error'), t('errors.activeRental'), [
                {
                  text: t('errors.activeRentalAction'),
                  onPress: () => router.push('/(tabs)/alquiler-activo'),
                },
                { text: tCommon('cancel'), style: 'cancel' },
              ]);
              return;
            }
            if (error.code === 'STATION_OFFLINE' || error.code === 'POWER_BANK_UNAVAILABLE') {
              Alert.alert(tCommon('error'), t('errors.stationUnavailable'), [
                {
                  text: t('errors.stationUnavailableAction'),
                  onPress: () => router.push('/(tabs)/escanear'),
                },
                { text: tCommon('cancel'), style: 'cancel' },
              ]);
              return;
            }
            if (error.code === 'PAYMENT_METHOD_NOT_FOUND') {
              Alert.alert(tCommon('error'), t('errors.paymentMethodNotFound'));
              return;
            }
          }
          Alert.alert(tCommon('error'), t('errors.generic'));
        },
      },
    );
  };

  if (station === null) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{t('errorNoStation')}</Text>
          <PrimaryButton label={t('header.back')} onPress={handleBack} />
        </View>
      </SafeAreaView>
    );
  }

  if (station.estado !== 'listo') {
    Alert.alert(t('unavailableAlertTitle'), t('unavailableAlertMessage'), [
      { text: tCommon('ok'), style: 'default', onPress: handleBack },
    ]);
    return null;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={handleBack}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t('header.back')}
          style={styles.iconButton}
        >
          <ArrowLeft size={24} color={theme.colors.icon.default} />
        </Pressable>
        <View style={styles.logoBox}>
          <MoltechLogo width={120} height={36} />
        </View>
        <NotificationBellButton />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.titleSection}>
          <Text style={styles.title}>{t('title')}</Text>
          <View style={styles.stationRow}>
            <MapPin size={16} color={theme.colors.icon.default} />
            <Text style={styles.stationText}>{station.nombre}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t('duration.label')}</Text>
          <HourSelector value={selectedHours} onChange={setSelectedHours} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t('coupon.label')}</Text>
          <CouponInput onApply={handleCouponApply} />
        </View>

        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>{t('totalCost.label')}</Text>
          <Text style={styles.totalAmount}>
            ${totalCost.toLocaleString('es-CO')} {t('totalCost.currency')}
          </Text>
          <View style={styles.hoursBadge}>
            <Clock size={14} color={theme.colors.text.brand} />
            <Text style={styles.hoursBadgeText}>
              {t('totalCost.selectedHours', { count: selectedHours })}
            </Text>
          </View>
        </View>

        <View style={styles.baseRateRow}>
          <Text style={styles.baseRateLabel}>{t('baseRate')}</Text>
          <Text style={styles.baseRateValue}>
            ${tarifaPorHora.toLocaleString('es-CO')} {t('totalCost.currency')}
          </Text>
        </View>

        <View style={styles.warningCard}>
          <TriangleAlert size={20} color={theme.colors.bg.brand} style={styles.warningIcon} />
          <View style={styles.warningContent}>
            <Text style={styles.warningTitle}>{t('noteWarning.title')}</Text>
            <Text style={styles.warningMessage}>
              {t('noteWarning.message')}{' '}
              <Text style={styles.warningAmount}>
                ${LATE_RETURN_PENALTY.toLocaleString('es-CO')} {t('totalCost.currency')}.
              </Text>
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t('paymentMethod.title')}</Text>
          {activePaymentMethod !== null ? (
            <PaymentCardDisplay
              card={{
                id: activePaymentMethod.id,
                titular: activePaymentMethod.cardholderName,
                marca: activePaymentMethod.type,
                ultimosDigitos: activePaymentMethod.lastFourDigits,
                mesVencimiento: activePaymentMethod.expiryMonth,
                anioVencimiento: activePaymentMethod.expiryYear,
                esPredeterminada: activePaymentMethod.isDefault,
                tokenPasarela: '',
              }}
              variant="compact"
              onPress={handleCardPress}
            />
          ) : (
            <View style={styles.noCardBox}>
              <CreditCard size={20} color={theme.colors.text.secondary} />
              <Text style={styles.noCardText}>{t('errors.noPaymentMethod')}</Text>
            </View>
          )}
        </View>

        <PrimaryButton
          label={isPending ? t('processing.title') : t('submit')}
          onPress={handleSubmit}
          disabled={isPending}
          leftIcon={<CreditCard size={20} color={theme.colors.text.inverse} />}
        />
      </ScrollView>

      <Modal
        visible={isPending}
        onClose={() => {
          /* Loading modal: dismissed only when mutation settles */
        }}
        title={t('processing.title')}
        message={t('processing.message')}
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
    iconButton: { width: 40, alignItems: 'center' },
    logoBox: { flex: 1, alignItems: 'center' },
    scroll: {
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[4],
      gap: theme.spacing[5],
    },
    titleSection: { gap: theme.spacing[2] },
    title: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
    },
    stationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[1],
    },
    stationText: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    section: { gap: theme.spacing[3] },
    sectionLabel: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    totalCard: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      padding: theme.spacing[5],
      gap: theme.spacing[2],
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      alignItems: 'center',
    },
    totalLabel: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
      letterSpacing: 0.5,
    },
    totalAmount: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.brand,
    },
    hoursBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[1],
      backgroundColor: theme.colors.bg.canvas,
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[1],
      borderRadius: theme.radii.full,
      marginTop: theme.spacing[2],
    },
    hoursBadgeText: {
      ...theme.typography.body.sm,
      color: theme.colors.text.brand,
    },
    baseRateRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: theme.spacing[2],
    },
    baseRateLabel: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    baseRateValue: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    warningCard: {
      flexDirection: 'row',
      gap: theme.spacing[3],
      backgroundColor: theme.palette.secondary[1000],
      padding: theme.spacing[4],
      borderRadius: theme.radii.lg,
    },
    warningIcon: {
      marginTop: 2,
    },
    warningContent: {
      flex: 1,
      gap: theme.spacing[1],
    },
    warningTitle: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
    },
    warningMessage: {
      ...theme.typography.body.md,
      color: theme.colors.text.inverse,
      opacity: 0.9,
    },
    warningAmount: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
      opacity: 1,
    },
    noCardBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[3],
      backgroundColor: theme.colors.bg.surface,
      padding: theme.spacing[3],
      borderRadius: theme.radii.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    noCardText: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    errorContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing[5],
      gap: theme.spacing[4],
    },
    errorText: {
      ...theme.typography.body.lg,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
  });
}
