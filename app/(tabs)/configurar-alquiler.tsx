import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Bell, Clock, CreditCard, MapPin, TriangleAlert } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CouponInput } from '@/components/feature/CouponInput';
import { HourSelector } from '@/components/feature/HourSelector';
import { PaymentCardDisplay } from '@/components/feature/PaymentCardDisplay';
import { Modal } from '@/components/ui/Modal';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SIMULATED_POWERBANK } from '@/data/scan-qr-powerbank';
import { MOCK_STATIONS } from '@/data/stations';
import { useTheme } from '@/hooks/ui/useTheme';
import { usePaymentsStore } from '@/stores/payments.store';

import type { Theme } from '@/theme';

const PROCESSING_DURATION_MS = 3000;
const LATE_RETURN_PENALTY = 200000; // COP

export default function ConfigurarAlquilerScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('configurarAlquiler');
  const router = useRouter();

  const params = useLocalSearchParams<{ stationId?: string }>();
  const station = MOCK_STATIONS.find((s) => s.id === params.stationId) ?? null;
  // Reads from the payments store (not the static mock) so changes
  // from Tab Pagos / Editar Tarjeta propagate to the checkout flow.
  const defaultCard = usePaymentsStore(
    (state) => state.cards.find((c) => c.esPredeterminada) ?? null,
  );

  const [selectedHours, setSelectedHours] = useState(2);
  const [processingVisible, setProcessingVisible] = useState(false);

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
    // Capture before the timeout so TS keeps the non-null narrowing across
    // the async closure boundary.
    const stationId = station.id;
    setProcessingVisible(true);
    setTimeout(() => {
      setProcessingVisible(false);
      router.push({
        pathname: '/(tabs)/recibo',
        params: {
          stationId,
          powerbankId: SIMULATED_POWERBANK.codigo,
          hours: String(selectedHours),
          totalCost: String(totalCost),
          tarifaPorHora: String(tarifaPorHora),
        },
      });
    }, PROCESSING_DURATION_MS);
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
        <Pressable
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t('header.notifications')}
          style={styles.iconButton}
        >
          <Bell size={24} color={theme.colors.icon.default} />
        </Pressable>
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
          {defaultCard !== null ? (
            <PaymentCardDisplay card={defaultCard} variant="compact" onPress={handleCardPress} />
          ) : (
            <View style={styles.noCardBox}>
              <CreditCard size={20} color={theme.colors.text.secondary} />
              <Text style={styles.noCardText}>{t('paymentMethod.noCard')}</Text>
            </View>
          )}
        </View>

        <PrimaryButton
          label={t('submit')}
          onPress={handleSubmit}
          leftIcon={<CreditCard size={20} color={theme.colors.text.inverse} />}
        />
      </ScrollView>

      <Modal
        visible={processingVisible}
        onClose={() => {
          /* Loading modal: dismissed only via timeout */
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
