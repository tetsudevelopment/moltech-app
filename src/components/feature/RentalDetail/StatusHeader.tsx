import { CheckCircle2, Clock, XCircle } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

type StatusHeaderVariant = 'completed' | 'cancelled' | 'active';

interface StatusHeaderProps {
  variant: StatusHeaderVariant;
  title: string;
  subtitle: string;
}

const ICON_SIZE = 56;
const RING_SIZE = 96;

export function StatusHeader({ variant, title, subtitle }: StatusHeaderProps) {
  const theme = useTheme();
  const styles = createStyles(theme, variant);

  const renderIcon = () => {
    if (variant === 'completed') {
      return <CheckCircle2 size={ICON_SIZE} color={theme.colors.icon.success} strokeWidth={2} />;
    }
    if (variant === 'cancelled') {
      return <XCircle size={ICON_SIZE} color={theme.colors.icon.error} strokeWidth={2} />;
    }
    return <Clock size={ICON_SIZE} color={theme.colors.icon.brand} strokeWidth={2} />;
  };

  return (
    <View style={styles.container}>
      <View style={styles.iconRing}>{renderIcon()}</View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

function createStyles(theme: Theme, variant: StatusHeaderVariant) {
  const ringTint =
    variant === 'completed'
      ? theme.colors.status.successTint
      : variant === 'cancelled'
        ? theme.colors.status.errorTint
        : theme.colors.bg.brandTint;

  return StyleSheet.create({
    container: {
      alignItems: 'center',
      gap: theme.spacing[2],
      paddingVertical: theme.spacing[3],
    },
    iconRing: {
      width: RING_SIZE,
      height: RING_SIZE,
      borderRadius: RING_SIZE / 2,
      backgroundColor: ringTint,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: theme.spacing[2],
    },
    title: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
      textAlign: 'center',
    },
    subtitle: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
  });
}
