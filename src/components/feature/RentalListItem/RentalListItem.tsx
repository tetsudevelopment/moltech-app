import { BatteryCharging } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';
import { formatCurrency, formatDuration, formatShortDate } from '@/utils/rental-format';

import type { Rental } from '@/data/rental-history';
import type { Theme } from '@/theme';

interface RentalListItemProps {
  rental: Rental;
  onPress?: (() => void) | undefined;
}

export function RentalListItem({ rental, onPress }: RentalListItemProps) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t, i18n } = useTranslation('rentalHistory');

  const renderRight = () => {
    if (rental.status === 'cancelled') {
      return (
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{t('status.cancelled')}</Text>
        </View>
      );
    }
    if (rental.status === 'active') {
      return (
        <View style={styles.statusBadge}>
          <Text style={styles.statusTextActive}>{t('status.active')}</Text>
        </View>
      );
    }
    // Completed: show a small "FINALIZADO" badge above the price so the
    // status is visually unambiguous (cancelled and active have their
    // own badges; previously completed had only the price, breaking
    // visual symmetry with the rest of the list).
    return (
      <View style={styles.priceWrapper}>
        <View style={styles.completedBadge}>
          <Text style={styles.completedBadgeText}>{t('status.completed')}</Text>
        </View>
        <Text style={styles.price}>{formatCurrency(rental.total ?? 0, i18n.language)}</Text>
        <Text style={styles.currency}>{t('currency')}</Text>
      </View>
    );
  };

  const metaParts = [formatShortDate(rental.startedAt, i18n.language)];
  if (rental.status === 'completed' && rental.endedAt) {
    metaParts.push(formatDuration(rental.startedAt, rental.endedAt, i18n.language));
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
        <Text style={styles.station}>{rental.pickupStation.name}</Text>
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
      gap: 2,
    },
    completedBadge: {
      paddingHorizontal: theme.spacing[2],
      paddingVertical: 2,
      borderRadius: theme.radii.sm,
      backgroundColor: theme.colors.status.successTint,
    },
    completedBadgeText: {
      ...theme.typography.label.sm,
      fontSize: 10,
      color: theme.colors.status.successDark,
      letterSpacing: 0.5,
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
