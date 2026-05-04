import { Pencil } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

interface AvatarProps {
  initials: string;
  size?: number;
  showEditButton?: boolean;
  onEditPress?: () => void;
}

const DEFAULT_SIZE = 100;
const EDIT_BUTTON_SIZE = 32;
const BORDER_WIDTH = 3;

export function Avatar({
  initials,
  size = DEFAULT_SIZE,
  showEditButton = false,
  onEditPress,
}: AvatarProps) {
  const theme = useTheme();
  const styles = createStyles(theme, size);

  return (
    <View style={styles.container}>
      <View style={styles.circle}>
        <Text style={styles.initials}>{initials.toUpperCase()}</Text>
      </View>
      {showEditButton ? (
        <Pressable
          onPress={onEditPress}
          accessibilityRole="button"
          accessibilityLabel="Editar perfil"
          hitSlop={8}
          style={styles.editButton}
        >
          <Pencil size={16} color={theme.colors.text.inverse} strokeWidth={2.5} />
        </Pressable>
      ) : null}
    </View>
  );
}

function createStyles(theme: Theme, size: number) {
  return StyleSheet.create({
    container: {
      width: size,
      height: size,
      position: 'relative',
    },
    circle: {
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: theme.colors.bg.brand,
      borderWidth: BORDER_WIDTH,
      borderColor: theme.colors.bg.brand,
      alignItems: 'center',
      justifyContent: 'center',
    },
    initials: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.inverse,
    },
    editButton: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      width: EDIT_BUTTON_SIZE,
      height: EDIT_BUTTON_SIZE,
      borderRadius: EDIT_BUTTON_SIZE / 2,
      backgroundColor: theme.colors.bg.brand,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: theme.colors.bg.canvas,
    },
  });
}
