import { Check } from 'lucide-react-native';
import { Modal, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

interface SuccessModalProps {
  visible: boolean;
  title: string;
  message: string;
  buttonLabel: string;
  onClose: () => void;
  theme?: Theme | undefined;
}

const ICON_SIZE = 48;
const ICON_RING_SIZE = 96;

export function SuccessModal({
  visible,
  title,
  message,
  buttonLabel,
  onClose,
  theme: themeOverride,
}: SuccessModalProps) {
  const themeFromHook = useTheme();
  const theme = themeOverride ?? themeFromHook;
  const styles = createStyles(theme);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.iconRing}>
            <Check size={ICON_SIZE} color={theme.colors.status.success} strokeWidth={3} />
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <PrimaryButton theme={theme} label={buttonLabel} onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: theme.colors.bg.overlay,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing[5],
    },
    card: {
      width: '100%',
      maxWidth: 360,
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.xl,
      padding: theme.spacing[6],
      gap: theme.spacing[4],
      ...theme.shadows.xl,
    },
    iconRing: {
      alignSelf: 'center',
      width: ICON_RING_SIZE,
      height: ICON_RING_SIZE,
      borderRadius: ICON_RING_SIZE / 2,
      backgroundColor: theme.colors.status.successTint,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: theme.spacing[1],
    },
    title: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
      textAlign: 'center',
    },
    message: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
  });
}
