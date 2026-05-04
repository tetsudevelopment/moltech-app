import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';
import type { ReactNode } from 'react';

interface ActionCardProps {
  icon: ReactNode;
  label: string;
  onPress: () => void;
  variant?: 'large' | 'small';
}

const LARGE_ICON_SIZE = 56;
const SMALL_ICON_SIZE = 44;

export function ActionCard({ icon, label, onPress, variant = 'large' }: ActionCardProps) {
  const theme = useTheme();
  const styles = createStyles(theme, variant);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.iconContainer}>{icon}</View>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

function createStyles(theme: Theme, variant: 'large' | 'small') {
  const isLarge = variant === 'large';
  const iconSize = isLarge ? LARGE_ICON_SIZE : SMALL_ICON_SIZE;

  return StyleSheet.create({
    card: {
      flex: 1,
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      padding: isLarge ? theme.spacing[4] : theme.spacing[3],
      gap: isLarge ? theme.spacing[3] : theme.spacing[2],
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      minHeight: isLarge ? 140 : 100,
    },
    cardPressed: {
      backgroundColor: theme.colors.bg.canvas,
    },
    iconContainer: {
      width: iconSize,
      height: iconSize,
      borderRadius: iconSize / 2,
      backgroundColor: theme.colors.bg.brand,
      alignItems: 'center',
      justifyContent: 'center',
    },
    label: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
      textAlign: 'center',
    },
  });
}
