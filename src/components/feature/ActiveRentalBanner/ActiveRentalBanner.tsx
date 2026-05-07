import { useRouter } from 'expo-router';
import { BatteryCharging, ChevronRight, Clock } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';
import { computeRentalStatus, useActiveRentalStore } from '@/stores/active-rental.store';

import type { Theme } from '@/theme';

const TICK_INTERVAL_MS = 1000;

function formatHHMM(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  return [hours, minutes].map((v) => String(v).padStart(2, '0')).join(':');
}

export function ActiveRentalBanner() {
  const theme = useTheme();
  const { t } = useTranslation('activeRentalBanner');
  const router = useRouter();

  const rental = useActiveRentalStore((s) => s.rental);
  const [now, setNow] = useState(Date.now());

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

  if (rental === null || status === null) return null;

  const styles = createStyles(theme, status.phase);

  const phaseLabel =
    status.phase === 'overdue'
      ? t('label.overdue')
      : status.phase === 'grace'
        ? t('label.grace')
        : t('label.normal');

  const timerSeconds =
    status.phase === 'overdue' ? status.overdueMinutes * 60 : status.remainingSeconds;

  const timerLabel = status.phase === 'overdue' ? t('overtime') : t('remaining');

  const handlePress = () => {
    router.push('/(tabs)/alquiler-activo');
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`${phaseLabel}: ${rental.stationName}`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.row}>
        <View style={styles.iconBox}>
          <BatteryCharging
            size={24}
            color={status.phase === 'normal' ? theme.colors.bg.brand : theme.colors.text.inverse}
          />
        </View>

        <View style={styles.content}>
          <Text style={styles.phaseLabel}>{phaseLabel}</Text>
          <Text style={styles.stationName}>{rental.stationName}</Text>

          <View style={styles.timerRow}>
            <Clock
              size={14}
              color={
                status.phase === 'normal' ? theme.colors.text.secondary : theme.colors.text.inverse
              }
            />
            <Text style={styles.timerText}>
              {timerLabel}: {status.phase === 'overdue' ? '+' : ''}
              {formatHHMM(timerSeconds)}
            </Text>
          </View>
        </View>

        <ChevronRight
          size={20}
          color={status.phase === 'normal' ? theme.colors.icon.default : theme.colors.text.inverse}
        />
      </View>
    </Pressable>
  );
}

function createStyles(theme: Theme, phase: 'normal' | 'grace' | 'overdue') {
  const isOnDark = phase !== 'normal';
  const cardBg =
    phase === 'overdue'
      ? theme.palette.secondary[1000]
      : phase === 'grace'
        ? theme.colors.bg.brand
        : theme.colors.bg.surface;

  const labelColor = isOnDark ? theme.colors.text.inverse : theme.colors.text.brand;
  const stationColor = isOnDark ? theme.colors.text.inverse : theme.colors.text.primary;
  const timerColor = isOnDark ? theme.colors.text.inverse : theme.colors.text.secondary;

  return StyleSheet.create({
    card: {
      backgroundColor: cardBg,
      borderRadius: theme.radii.lg,
      padding: theme.spacing[4],
      borderWidth: phase === 'normal' ? 1 : 0,
      borderColor: theme.colors.border.default,
    },
    cardPressed: {
      opacity: 0.85,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[3],
    },
    iconBox: {
      width: 48,
      height: 48,
      borderRadius: theme.radii.md,
      backgroundColor: isOnDark ? 'rgba(255,255,255,0.15)' : theme.colors.bg.canvas,
      alignItems: 'center',
      justifyContent: 'center',
    },
    content: {
      flex: 1,
      gap: 2,
    },
    phaseLabel: {
      ...theme.typography.label.sm,
      color: labelColor,
      letterSpacing: 0.5,
    },
    stationName: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: stationColor,
    },
    timerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[1],
      marginTop: 2,
    },
    timerText: {
      ...theme.typography.body.sm,
      color: timerColor,
      fontVariant: ['tabular-nums'],
    },
  });
}
