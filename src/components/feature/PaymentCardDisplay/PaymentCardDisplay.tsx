import { CreditCard, Wifi } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { CardBrand, PaymentMethod } from '@/data/payment-methods';
import type { Theme } from '@/theme';

interface PaymentCardDisplayProps {
  card: PaymentMethod;
  variant: 'large' | 'compact';
  onPress?: () => void;
  onEditPress?: () => void;
}

const BRAND_LABELS: Record<CardBrand, string> = {
  visa: 'VISA',
  mastercard: 'Mastercard',
  amex: 'AMEX',
  diners: 'Diners',
  otro: 'Tarjeta',
};

export function PaymentCardDisplay({
  card,
  variant,
  onPress,
  onEditPress,
}: PaymentCardDisplayProps) {
  const theme = useTheme();
  const { t } = useTranslation('pagos');

  if (variant === 'large') {
    const styles = createLargeStyles(theme);
    return (
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <Wifi size={20} color={theme.colors.text.inverse} style={styles.iconRotate} />
          </View>
          {card.esPredeterminada ? (
            <View style={styles.defaultBadge}>
              <Text style={styles.defaultBadgeText}>{t('default')}</Text>
            </View>
          ) : null}
        </View>

        {card.alias !== undefined && card.alias.length > 0 ? (
          <Text style={styles.aliasLine} numberOfLines={1}>
            {card.alias}
          </Text>
        ) : null}

        <View style={styles.numberRow}>
          <Text style={styles.numberMasked}>* * * * * * * * * * * *</Text>
          <Text style={styles.lastFour}>{card.ultimosDigitos}</Text>
        </View>

        <View style={styles.expiryRow}>
          <Text style={styles.expiryText}>
            EXP: {String(card.mesVencimiento).padStart(2, '0')}/
            {String(card.anioVencimiento).padStart(2, '0')}
          </Text>
          <Text style={styles.brandText}>{BRAND_LABELS[card.marca]}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.footer}>
          <Text style={styles.titularText}>{card.titular}</Text>
          {onEditPress !== undefined ? (
            <Pressable onPress={onEditPress} accessibilityRole="link">
              <Text style={styles.editLink}>{t('edit')}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  }

  const styles = createCompactStyles(theme);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.iconBox}>
        <CreditCard size={20} color={theme.colors.icon.default} />
      </View>
      <View style={styles.info}>
        {card.alias !== undefined && card.alias.length > 0 ? (
          <Text style={styles.aliasLine} numberOfLines={1}>
            {card.alias}
          </Text>
        ) : null}
        <Text style={styles.brandLine}>
          {BRAND_LABELS[card.marca]} •••• {card.ultimosDigitos}
        </Text>
        <Text style={styles.expiryLine}>
          {t('expires')} {String(card.mesVencimiento).padStart(2, '0')}/
          {String(card.anioVencimiento).padStart(2, '0')}
        </Text>
      </View>
      {card.esPredeterminada ? (
        <View style={styles.defaultBadge}>
          <Text style={styles.defaultBadgeText}>{t('default')}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

function createLargeStyles(theme: Theme) {
  return StyleSheet.create({
    card: {
      backgroundColor: theme.palette.secondary[1000],
      borderRadius: theme.radii.lg,
      padding: theme.spacing[4],
      gap: theme.spacing[3],
      borderLeftWidth: 4,
      borderLeftColor: theme.colors.bg.brand,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    iconCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      borderWidth: 2,
      borderColor: theme.colors.text.inverse,
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconRotate: { transform: [{ rotate: '90deg' }] },
    defaultBadge: {
      backgroundColor: theme.colors.bg.brand,
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[1],
      borderRadius: theme.radii.full,
    },
    defaultBadgeText: {
      ...theme.typography.label.sm,
      color: theme.colors.text.inverse,
      letterSpacing: 0.5,
    },
    aliasLine: {
      ...theme.typographyVariants.bodyLgSemibold,
      color: theme.colors.text.inverse,
    },
    numberRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[3],
      marginVertical: theme.spacing[2],
    },
    numberMasked: {
      ...theme.typography.heading.md,
      color: theme.colors.text.inverse,
      letterSpacing: 2,
    },
    lastFour: {
      ...theme.typography.heading.md,
      color: theme.colors.text.inverse,
    },
    expiryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    expiryText: {
      ...theme.typography.body.md,
      color: theme.colors.text.inverse,
      opacity: 0.7,
    },
    brandText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
      opacity: 0.7,
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.text.inverse,
      opacity: 0.2,
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    titularText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
    },
    editLink: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.bg.brand,
    },
  });
}

function createCompactStyles(theme: Theme) {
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
    cardPressed: { backgroundColor: theme.colors.bg.canvas },
    iconBox: {
      width: 40,
      height: 28,
      borderRadius: theme.radii.sm,
      backgroundColor: theme.colors.bg.canvas,
      alignItems: 'center',
      justifyContent: 'center',
    },
    info: { flex: 1, gap: 2 },
    aliasLine: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    brandLine: {
      ...theme.typography.body.sm,
      fontFamily: theme.fontFamily.semibold,
      color: theme.colors.text.primary,
    },
    expiryLine: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
    },
    defaultBadge: {
      flexShrink: 0,
      backgroundColor: theme.colors.bg.brand,
      paddingHorizontal: theme.spacing[2],
      paddingVertical: 2,
      borderRadius: theme.radii.full,
    },
    defaultBadgeText: {
      ...theme.typography.label.sm,
      color: theme.colors.text.inverse,
      letterSpacing: 0.5,
    },
  });
}
