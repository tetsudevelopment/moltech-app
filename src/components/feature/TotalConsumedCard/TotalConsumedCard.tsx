import { History } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';
import { formatCurrency } from '@/utils/rental-format';

import type { Theme } from '@/theme';

interface TotalConsumedCardProps {
  total: number;
  onIconPress?: (() => void) | undefined;
}

export function TotalConsumedCard({ total, onIconPress }: TotalConsumedCardProps) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t, i18n } = useTranslation('rentalHistory');

  return (
    <View style={styles.card}>
      <View style={styles.info}>
        <Text style={styles.label}>{t('totalConsumed.label')}</Text>
        <Text style={styles.amount}>
          {formatCurrency(total, i18n.language)} {t('currency')}
        </Text>
      </View>
      <Pressable
        onPress={onIconPress}
        accessibilityRole="button"
        accessibilityLabel={t('totalConsumed.infoButton')}
        style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}
      >
        <History size={24} color={theme.colors.text.inverse} />
      </Pressable>
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[3],
      backgroundColor: theme.palette.secondary[1000],
      padding: theme.spacing[4],
      borderRadius: theme.radii.lg,
    },
    info: {
      flex: 1,
      gap: theme.spacing[1],
    },
    label: {
      ...theme.typography.label.sm,
      color: theme.colors.text.inverse,
      opacity: 0.7,
      letterSpacing: 0.5,
    },
    amount: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.inverse,
    },
    iconButton: {
      width: 56,
      height: 56,
      borderRadius: theme.radii.md,
      backgroundColor: theme.colors.bg.brand,
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconButtonPressed: {
      opacity: 0.85,
    },
  });
}
