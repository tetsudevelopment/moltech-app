import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';
import type { ReactNode } from 'react';

interface ProfileMenuItemProps {
  icon: ReactNode;
  label: string;
  onPress: () => void;
  destructive?: boolean;
  showChevron?: boolean;
  isLast?: boolean;
}

const ICON_SIZE = 36;

export function ProfileMenuItem({
  icon,
  label,
  onPress,
  destructive = false,
  showChevron = true,
  isLast = false,
}: ProfileMenuItemProps) {
  const theme = useTheme();
  const styles = createStyles(theme, destructive, isLast);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.container, pressed && styles.containerPressed]}
    >
      <View style={styles.iconWrapper}>{icon}</View>
      <Text style={styles.label}>{label}</Text>
      {showChevron ? <ChevronRight size={20} color={theme.colors.icon.default} /> : null}
    </Pressable>
  );
}

function createStyles(theme: Theme, destructive: boolean, isLast: boolean) {
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[3],
      paddingVertical: theme.spacing[3],
      paddingHorizontal: theme.spacing[4],
      borderBottomWidth: isLast ? 0 : 1,
      borderBottomColor: theme.colors.border.default,
    },
    containerPressed: {
      backgroundColor: theme.colors.bg.canvas,
    },
    iconWrapper: {
      width: ICON_SIZE,
      height: ICON_SIZE,
      borderRadius: ICON_SIZE / 2,
      backgroundColor: theme.colors.bg.canvas,
      alignItems: 'center',
      justifyContent: 'center',
    },
    label: {
      flex: 1,
      ...theme.typographyVariants.bodyMdSemibold,
      color: destructive ? theme.colors.text.brand : theme.colors.text.primary,
    },
  });
}
