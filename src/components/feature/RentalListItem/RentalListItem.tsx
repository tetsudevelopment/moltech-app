import { BatteryCharging } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';
import { formatCOP, formatRentalDate, formatRentalDuration } from '@/utils/rental-format';

import type { Rental } from '@/data/rental-history';
import type { Theme } from '@/theme';

interface RentalListItemProps {
  rental: Rental;
  onPress?: (() => void) | undefined;
}

export function RentalListItem({ rental, onPress }: RentalListItemProps) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('rentalHistory');

  const isFinalized = rental.estado === 'finalizado';

  const renderRight = () => {
    if (rental.estado === 'cancelado') {
      return (
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{t('status.cancelado')}</Text>
        </View>
      );
    }
    if (rental.estado === 'activo') {
      return (
        <View style={styles.statusBadge}>
          <Text style={styles.statusTextActive}>{t('status.activo')}</Text>
        </View>
      );
    }
    return (
      <View style={styles.priceWrapper}>
        <Text style={styles.price}>{formatCOP(rental.costoFinal)}</Text>
        <Text style={styles.currency}>{t('currency')}</Text>
      </View>
    );
  };

  const metaParts = [formatRentalDate(rental.fechaInicio)];
  if (isFinalized) {
    metaParts.push(formatRentalDuration(rental.duracionMinutos));
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.iconBox}>
        <BatteryCharging size={20} color={theme.colors.icon.default} />
      </View>
      <View style={styles.info}>
        <Text style={styles.station}>{rental.estacion}</Text>
        <Text style={styles.meta}>{metaParts.join(' • ')}</Text>
      </View>
      {renderRight()}
    </Pressable>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[3],
      backgroundColor: theme.colors.bg.surface,
      padding: theme.spacing[3],
      borderRadius: theme.radii.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    cardPressed: {
      backgroundColor: theme.colors.bg.canvas,
    },
    iconBox: {
      width: 44,
      height: 44,
      borderRadius: theme.radii.md,
      backgroundColor: theme.colors.bg.canvas,
      alignItems: 'center',
      justifyContent: 'center',
    },
    info: {
      flex: 1,
      gap: 2,
    },
    station: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    meta: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
    },
    priceWrapper: {
      alignItems: 'flex-end',
    },
    price: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.brand,
    },
    currency: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
    },
    statusBadge: {
      paddingHorizontal: theme.spacing[2],
      paddingVertical: theme.spacing[1],
      borderRadius: theme.radii.sm,
      backgroundColor: theme.colors.bg.canvas,
    },
    statusText: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
      letterSpacing: 0.5,
    },
    statusTextActive: {
      ...theme.typography.label.sm,
      color: theme.colors.status.success,
      letterSpacing: 0.5,
    },
  });
}
