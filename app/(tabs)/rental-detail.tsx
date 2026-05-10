import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Bell, FileX, MessageCircle } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ChargeBreakdown,
  StationCard,
  StatusHeader,
  TimelineSection,
} from '@/components/feature/RentalDetail';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { MOLTECH_WHATSAPP_NUMBER } from '@/constants/business/support';
import { useTheme } from '@/hooks/ui/useTheme';
import { useAndroidBackHandler } from '@/hooks/useAndroidBackHandler';
import { useCurrentUser } from '@/queries/auth.queries';
import { useActiveRentalStore } from '@/stores/active-rental.store';
import { useRentalHistoryStore } from '@/stores/rental-history.store';
import { activeRentalToRental } from '@/utils/rental-adapter';
import { formatCurrency, formatDateTime, formatDuration } from '@/utils/rental-format';
import { openWhatsApp } from '@/utils/whatsapp';

import type { ExtraChargeLabel, Rental, RentalStation } from '@/data/rental-history';
import type { Theme } from '@/theme';

const EXTRA_CHARGE_KEY: Record<ExtraChargeLabel, string> = {
  overdue: 'charges.extra.overdue',
  damage: 'charges.extra.damage',
  earlyCancellation: 'charges.extra.earlyCancellation',
};

function openMaps(station: RentalStation): void {
  const url = `https://www.google.com/maps/search/?api=1&query=${station.latitude},${station.longitude}`;
  void Linking.openURL(url).catch((err) => {
    console.warn('rental-detail: failed to open maps', err);
  });
}

/**
 * Looks up a rental by id across the two stores (history + active).
 * History takes precedence — once a rental moves from active to
 * completed (recibo-final adds to history then clears active), the
 * detail screen sees the completed entry first and renders the final
 * receipt instead of the active layout.
 */
function useRentalById(id: string | undefined): Rental | undefined {
  const fromHistory = useRentalHistoryStore((state) =>
    typeof id === 'string' ? state.getRentalById(id) : undefined,
  );
  const activeRental = useActiveRentalStore((state) => state.rental);
  if (fromHistory) return fromHistory;
  if (id !== undefined && activeRental && activeRental.rentalId === id) {
    return activeRentalToRental(activeRental);
  }
  return undefined;
}

export default function RentalDetailScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('rentalDetail');
  const router = useRouter();

  const { id, from } = useLocalSearchParams<{ id?: string; from?: string }>();
  const rental = useRentalById(typeof id === 'string' ? id : undefined);
  const fromValue = from === 'inicio' ? 'inicio' : 'perfil';

  const user = useCurrentUser();

  // router.back() doesn't work in this Tabs navigator (no Stack), so
  // we explicitly push to rental-history with the same `from` so the
  // origin tab keeps its highlight.
  const handleBack = useCallback(() => {
    router.push({
      pathname: '/(tabs)/rental-history',
      params: { from: fromValue },
    });
  }, [router, fromValue]);

  useAndroidBackHandler(handleBack);

  if (!rental) {
    return <NotFoundView onBack={handleBack} />;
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
        <Text style={styles.rentalIdLabel}>
          {t('header.title', { id: shortenRentalId(rental.id) })}
        </Text>

        {rental.status === 'active' ? (
          <ActiveLayout rental={rental} user={user} />
        ) : (
          <FinishedLayout rental={rental} user={user} onBack={handleBack} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function shortenRentalId(id: string): string {
  // RNT-AB1234 → AB1234. rental-1700000000 → 1700000000.
  return id.replace(/^RNT-/i, '').replace(/^rental-/i, '');
}

const ELAPSED_TICK_MS = 60_000; // 1 minute

function ActiveLayout({
  rental,
  user,
}: {
  rental: Rental;
  user: ReturnType<typeof useCurrentUser>;
}) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t, i18n } = useTranslation('rentalDetail');

  // Force a re-render every minute so formatDuration's `Date.now()`
  // refreshes and the "Tiempo transcurrido" row stays accurate. Gated
  // by useFocusEffect so the timer pauses when the user navigates
  // away — cheaper on battery, and the next focus picks up the
  // current elapsed time on the next render anyway.
  const [, setTick] = useState(0);
  useFocusEffect(
    useCallback(() => {
      const interval = setInterval(() => {
        setTick((value) => value + 1);
      }, ELAPSED_TICK_MS);
      return () => clearInterval(interval);
    }, []),
  );

  const handleReportProblem = () => {
    const message =
      user && user.nombres && user.apellidos && user.email
        ? t('whatsapp.messageTemplate', {
            name: `${user.nombres} ${user.apellidos}`,
            email: user.email,
            id: shortenRentalId(rental.id),
            date: formatDateTime(rental.startedAt, i18n.language),
          })
        : t('whatsapp.fallbackTemplate', {
            id: shortenRentalId(rental.id),
            date: formatDateTime(rental.startedAt, i18n.language),
          });
    void openWhatsApp(MOLTECH_WHATSAPP_NUMBER, message);
  };

  return (
    <>
      <StatusHeader
        variant="active"
        title={t('activeStatus.label')}
        subtitle={t('activeStatus.subtitleDate', {
          date: formatDateTime(rental.startedAt, i18n.language),
        })}
      />

      <StationCard
        title={t('stations.pickup')}
        name={rental.pickupStation.name}
        address={rental.pickupStation.address}
        viewOnMapLabel={t('stations.viewOnMap')}
        onViewOnMap={() => openMaps(rental.pickupStation)}
      />

      <TimelineSection
        rows={[
          {
            label: t('timeline.started'),
            value: formatDateTime(rental.startedAt, i18n.language),
          },
          {
            label: t('timeline.elapsed'),
            value: formatDuration(rental.startedAt, undefined, i18n.language),
          },
        ]}
      />

      <ChargeBreakdown
        lines={[
          {
            label: t('charges.hourlyRate'),
            value: formatCurrency(rental.hourlyRate, i18n.language),
          },
        ]}
      />
      <Text style={styles.activeInfoText}>{t('activeStatus.infoText')}</Text>

      <Pressable
        onPress={handleReportProblem}
        accessibilityRole="button"
        style={({ pressed }) => [styles.reportButton, pressed && styles.reportButtonPressed]}
      >
        <MessageCircle
          size={20}
          color={theme.colors.text.inverse}
          fill={theme.colors.text.inverse}
        />
        <Text style={styles.reportButtonText}>{t('actions.reportProblem')}</Text>
      </Pressable>
    </>
  );
}

function FinishedLayout({
  rental,
  user,
  onBack,
}: {
  rental: Rental;
  user: ReturnType<typeof useCurrentUser>;
  onBack: () => void;
}) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t, i18n } = useTranslation('rentalDetail');

  const isCompleted = rental.status === 'completed';
  const isCancelled = rental.status === 'cancelled';
  const total = rental.total ?? 0;
  const isCancelledNoCharge = isCancelled && total === 0;

  const samePickupAndReturn =
    rental.returnStation !== undefined && rental.returnStation.id === rental.pickupStation.id;

  const endedAtIso = rental.endedAt ?? rental.startedAt;
  const formattedEndedAt = formatDateTime(endedAtIso, i18n.language);

  const handleReportProblem = () => {
    const message =
      user && user.nombres && user.apellidos && user.email
        ? t('whatsapp.messageTemplate', {
            name: `${user.nombres} ${user.apellidos}`,
            email: user.email,
            id: shortenRentalId(rental.id),
            date: formatDateTime(rental.startedAt, i18n.language),
          })
        : t('whatsapp.fallbackTemplate', {
            id: shortenRentalId(rental.id),
            date: formatDateTime(rental.startedAt, i18n.language),
          });
    void openWhatsApp(MOLTECH_WHATSAPP_NUMBER, message);
  };

  const subtitle = isCompleted
    ? t('status.completed.subtitleDate', { date: formattedEndedAt })
    : t('status.cancelled.subtitleDate', {
        date: formattedEndedAt,
        reason: rental.cancellationReason
          ? t(`status.cancelled.reasons.${rental.cancellationReason}`)
          : t('status.cancelled.reasons.other'),
      });

  // Build charge lines (only for finished rentals that did get charged).
  const chargeLines = !isCancelledNoCharge
    ? [
        {
          label: t('charges.hourlyRate'),
          value: formatCurrency(rental.hourlyRate, i18n.language),
        },
        {
          label: t('charges.hoursCharged'),
          value: String(rental.hoursCharged ?? 0),
        },
        {
          label: t('charges.subtotal'),
          value: formatCurrency(rental.subtotal ?? 0, i18n.language),
        },
        ...(rental.extraCharges ?? []).map((extra) => ({
          label: t(EXTRA_CHARGE_KEY[extra.labelKey] as never),
          value: formatCurrency(extra.amount, i18n.language),
        })),
      ]
    : [];

  return (
    <>
      <StatusHeader
        variant={isCompleted ? 'completed' : 'cancelled'}
        title={isCompleted ? t('status.completed.label') : t('status.cancelled.label')}
        subtitle={subtitle}
      />

      {samePickupAndReturn && rental.returnStation ? (
        <StationCard
          title={t('stations.single')}
          name={rental.pickupStation.name}
          address={rental.pickupStation.address}
          viewOnMapLabel={t('stations.viewOnMap')}
          onViewOnMap={() => openMaps(rental.pickupStation)}
        />
      ) : (
        <>
          <StationCard
            title={t('stations.pickup')}
            name={rental.pickupStation.name}
            address={rental.pickupStation.address}
            viewOnMapLabel={t('stations.viewOnMap')}
            onViewOnMap={() => openMaps(rental.pickupStation)}
          />
          {rental.returnStation ? (
            <StationCard
              title={t('stations.return')}
              name={rental.returnStation.name}
              address={rental.returnStation.address}
              viewOnMapLabel={t('stations.viewOnMap')}
              onViewOnMap={() => rental.returnStation && openMaps(rental.returnStation)}
            />
          ) : null}
        </>
      )}

      <TimelineSection
        rows={[
          {
            label: t('timeline.started'),
            value: formatDateTime(rental.startedAt, i18n.language),
          },
          {
            label: isCompleted ? t('timeline.ended') : t('timeline.endedCancelled'),
            value: formattedEndedAt,
          },
          {
            label: t('timeline.duration'),
            value: formatDuration(rental.startedAt, rental.endedAt, i18n.language),
          },
        ]}
      />

      {isCancelledNoCharge ? (
        <ChargeBreakdown lines={[]} noChargeMessage={t('charges.noCharge')} />
      ) : (
        <ChargeBreakdown
          lines={chargeLines}
          total={{
            label: t('charges.total'),
            value: formatCurrency(total, i18n.language),
          }}
          paymentMethod={
            rental.paymentMethod
              ? {
                  label: t('charges.paymentMethod'),
                  brandLabel: rental.paymentMethod.brand.toUpperCase(),
                  last4: rental.paymentMethod.last4,
                }
              : undefined
          }
        />
      )}

      <Pressable
        onPress={handleReportProblem}
        accessibilityRole="button"
        style={({ pressed }) => [styles.reportButton, pressed && styles.reportButtonPressed]}
      >
        <MessageCircle
          size={20}
          color={theme.colors.text.inverse}
          fill={theme.colors.text.inverse}
        />
        <Text style={styles.reportButtonText}>{t('actions.reportProblem')}</Text>
      </Pressable>

      <PrimaryButton label={t('actions.back')} onPress={onBack} />
    </>
  );
}

function NotFoundView({ onBack }: { onBack: () => void }) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('rentalDetail');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={onBack}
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
        <View style={styles.iconButton} />
      </View>

      <View style={styles.notFoundContainer}>
        <FileX size={64} color={theme.colors.icon.muted} strokeWidth={1.5} />
        <Text style={styles.notFoundTitle}>{t('notFound.title')}</Text>
        <Text style={styles.notFoundMessage}>{t('notFound.description')}</Text>
        <PrimaryButton label={t('notFound.back')} onPress={onBack} />
      </View>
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
      gap: theme.spacing[4],
    },
    rentalIdLabel: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
      textAlign: 'center',
      letterSpacing: 0.5,
    },
    activeInfoText: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
      textAlign: 'center',
      paddingHorizontal: theme.spacing[3],
    },
    reportButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[2],
      backgroundColor: theme.colors.social.whatsapp.bg,
      paddingVertical: theme.spacing[4],
      paddingHorizontal: theme.spacing[6],
      borderRadius: theme.radii.lg,
      minHeight: 56,
    },
    reportButtonPressed: { opacity: 0.85 },
    reportButtonText: {
      ...theme.typographyVariants.bodyLgSemibold,
      color: theme.colors.text.inverse,
    },
    notFoundContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing[5],
      gap: theme.spacing[3],
    },
    notFoundTitle: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
      textAlign: 'center',
      marginTop: theme.spacing[3],
    },
    notFoundMessage: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      textAlign: 'center',
      marginBottom: theme.spacing[3],
    },
  });
}
