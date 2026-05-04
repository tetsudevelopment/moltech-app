import { Modal as RNModal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';
import type { ReactNode } from 'react';

interface ModalAction {
  label: string;
  onPress: () => void;
}

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  message?: string;
  children?: ReactNode;
  primaryAction?: ModalAction & { variant?: 'primary' | 'danger' };
  secondaryAction?: ModalAction;
}

/**
 * Reusable modal with MOLTECH look. Supports:
 * - Title + optional message.
 * - Custom children (replaces message if provided).
 * - Primary + secondary action buttons (both optional).
 * - Backdrop press to dismiss.
 */
export function Modal({
  visible,
  onClose,
  title,
  message,
  children,
  primaryAction,
  secondaryAction,
}: ModalProps) {
  const theme = useTheme();
  const styles = createStyles(theme);

  const body =
    children ?? (message !== undefined ? <Text style={styles.message}>{message}</Text> : null);

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <Text style={styles.title}>{title}</Text>

          {body}

          {primaryAction !== undefined || secondaryAction !== undefined ? (
            <View style={styles.actions}>
              {secondaryAction !== undefined ? (
                <Pressable
                  onPress={secondaryAction.onPress}
                  style={({ pressed }) => [
                    styles.actionButton,
                    styles.secondaryButton,
                    pressed && styles.buttonPressed,
                  ]}
                  accessibilityRole="button"
                >
                  <Text style={styles.secondaryButtonText}>{secondaryAction.label}</Text>
                </Pressable>
              ) : null}

              {primaryAction !== undefined ? (
                <Pressable
                  onPress={primaryAction.onPress}
                  style={({ pressed }) => [
                    styles.actionButton,
                    primaryAction.variant === 'danger' ? styles.dangerButton : styles.primaryButton,
                    pressed && styles.buttonPressed,
                  ]}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryButtonText}>{primaryAction.label}</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </Pressable>
      </Pressable>
    </RNModal>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: theme.colors.bg.overlay,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing[5],
    },
    card: {
      width: '100%',
      maxWidth: 400,
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      padding: theme.spacing[5],
      gap: theme.spacing[4],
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
    actions: {
      flexDirection: 'row',
      gap: theme.spacing[3],
    },
    actionButton: {
      flex: 1,
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radii.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryButton: {
      backgroundColor: theme.colors.bg.brand,
    },
    dangerButton: {
      backgroundColor: theme.colors.bg.brand,
    },
    secondaryButton: {
      backgroundColor: theme.colors.bg.canvas,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    primaryButtonText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
    },
    secondaryButtonText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    buttonPressed: {
      opacity: 0.85,
    },
  });
}
