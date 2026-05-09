import { CreditCard } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

interface ChargeLine {
  label: string;
  value: string;
}

interface PaymentMethodInfo {
  label: string;
  brandLabel: string;
  last4: string;
}

interface ChargeBreakdownProps {
  /** Lines shown above the total separator (rate, hours, subtotal, extras). */
  lines: ChargeLine[];
  /** Total label + formatted amount. Hidden when `noChargeMessage` is set. */
  total?: ChargeLine | undefined;
  /** Payment method block. Hidden when `noChargeMessage` is set or undefined. */
  paymentMethod?: PaymentMethodInfo | undefined;
  /** Replaces the breakdown with a single message (cancelled with total=0). */
  noChargeMessage?: string | undefined;
}

export function ChargeBreakdown({
  lines,
  total,
  paymentMethod,
  noChargeMessage,
}: ChargeBreakdownProps) {
  const theme = useTheme();
  const styles = createStyles(theme);

  if (noChargeMessage) {
    return (
      <View style={styles.card}>
        <Text style={styles.noCharge}>{noChargeMessage}</Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      {lines.map((line) => (
        <View key={line.label} style={styles.row}>
          <Text style={styles.label}>{line.label}</Text>
          <Text style={styles.value}>{line.value}</Text>
        </View>
      ))}

      {total ? (
        <>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.totalLabel}>{total.label}</Text>
            <Text style={styles.totalValue}>{total.value}</Text>
          </View>
        </>
      ) : null}

      {paymentMethod ? (
        <View style={styles.paymentBlock}>
          <Text style={styles.paymentLabel}>{paymentMethod.label}</Text>
          <View style={styles.paymentRow}>
            <CreditCard size={20} color={theme.colors.icon.default} />
            <Text style={styles.paymentValue}>
              {paymentMethod.brandLabel} •••• {paymentMethod.last4}
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    card: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      padding: theme.spacing[4],
      gap: theme.spacing[3],
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    label: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    value: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.border.default,
    },
    totalLabel: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
    },
    totalValue: {
      ...theme.typography.heading.md,
      color: theme.colors.text.brand,
    },
    paymentBlock: {
      gap: theme.spacing[1],
      paddingTop: theme.spacing[2],
      borderTopWidth: 1,
      borderTopColor: theme.colors.border.default,
    },
    paymentLabel: {
      ...theme.typography.label.sm,
      color: theme.colors.text.secondary,
      letterSpacing: 0.5,
    },
    paymentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    paymentValue: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    noCharge: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      textAlign: 'center',
      paddingVertical: theme.spacing[3],
    },
  });
}
