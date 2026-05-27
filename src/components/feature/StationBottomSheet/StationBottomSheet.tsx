import { QrCode } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useTheme } from '@/hooks/ui/useTheme';

import type { Station } from '@/data/stations';
import type { Theme } from '@/theme';

interface StationBottomSheetProps {
  station: Station | null;
  onUnlock: () => void;
}

export function StationBottomSheet({ station, onUnlock }: StationBottomSheetProps) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('escanear');

  if (station === null) return null;

  const statusLabel =
    station.estado === 'listo'
      ? t('station.ready')
      : station.estado === 'mantenimiento'
        ? t('station.maintenance')
        : t('station.full');

  return (
    <View style={styles.container}>
      <View style={styles.handle} />

      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Text style={styles.stationName}>{station.nombre}</Text>
          <Text style={styles.distanceText}>
            {t('station.distance', { distance: station.distanciaMetros })} •{' '}
            <Text style={styles.openBadge}>
              {station.abierto ? t('station.open') : t('station.closed')}
            </Text>
          </Text>
        </View>
        <View style={styles.availableBadge}>
          <Text style={styles.availableText}>
            {t('station.available', { count: station.disponibles })}
          </Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>{t('station.price')}</Text>
          <Text style={styles.infoValue}>
            {t('station.pricePerHour', {
              price: station.precioPorHora.toLocaleString('es-CO'),
            })}
          </Text>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>{t('station.status')}</Text>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    station.estado === 'listo'
                      ? theme.colors.status.success
                      : theme.colors.status.error,
                },
              ]}
            />
            <Text style={styles.infoValue}>{statusLabel}</Text>
          </View>
        </View>
      </View>

      <View style={styles.unlockSection}>
        {station.estado !== 'listo' ? (
          <Text style={styles.unavailableMessage}>
            {station.estado === 'lleno'
              ? t('station.unavailableFull')
              : t('station.unavailableMaintenance')}
          </Text>
        ) : null}
        <PrimaryButton
          label={t('station.unlock')}
          onPress={onUnlock}
          disabled={station.estado !== 'listo'}
          leftIcon={<QrCode size={20} color={theme.colors.text.inverse} />}
        />
      </View>
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      backgroundColor: theme.colors.bg.surface,
      borderTopLeftRadius: theme.radii.xl,
      borderTopRightRadius: theme.radii.xl,
      padding: theme.spacing[4],
      paddingTop: theme.spacing[2],
      gap: theme.spacing[4],
      ...theme.shadows.lg,
      shadowOffset: { width: 0, height: -4 },
      shadowRadius: 12,
      elevation: 12,
    },
    handle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.colors.border.default,
      alignSelf: 'center',
      marginBottom: theme.spacing[2],
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: theme.spacing[3],
    },
    headerLeft: { flex: 1, gap: theme.spacing[1] },
    stationName: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
    },
    distanceText: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
    },
    openBadge: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    availableBadge: {
      backgroundColor: theme.colors.bg.canvas,
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[2],
      borderRadius: theme.radii.full,
    },
    availableText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.brand,
    },
    infoRow: {
      flexDirection: 'row',
      gap: theme.spacing[3],
    },
    infoCard: {
      flex: 1,
      backgroundColor: theme.colors.bg.canvas,
      borderRadius: theme.radii.md,
      padding: theme.spacing[3],
      gap: theme.spacing[1],
    },
    infoLabel: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
      letterSpacing: 0.5,
    },
    infoValue: {
      ...theme.typographyVariants.bodyLgSemibold,
      color: theme.colors.text.primary,
    },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    statusDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    unlockSection: {
      gap: theme.spacing[2],
    },
    unavailableMessage: {
      ...theme.typography.body.sm,
      color: theme.colors.status.error,
      textAlign: 'center',
    },
  });
}
