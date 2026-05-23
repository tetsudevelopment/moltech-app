import {
  ActivityIndicator,
  Modal as RNModal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';
import type { ReactNode } from 'react';

interface ModalAction {
  label: string;
  onPress: () => void;
  // Shows a spinner alongside the label and disables the button. Used
  // for actions that trigger an async operation (e.g. logout).
  loading?: boolean;
  // Disables the button without showing a spinner. Used to grey out
  // cancel/secondary buttons while a sibling action is loading.
  disabled?: boolean;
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
 * - Backdrop press to dismiss (suppressed while any action is loading,
 *   so an in-flight async cannot be cancelled by tapping outside).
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

  const anyActionLoading = (primaryAction?.loading ?? false) || (secondaryAction?.loading ?? false);

  const handleClose = () => {
    if (anyActionLoading) return;
    onClose();
  };

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <Pressable style={styles.backdrop} onPress={handleClose}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <Text style={styles.title}>{title}</Text>

          {body}

          {primaryAction !== undefined || secondaryAction !== undefined ? (
            <View style={styles.actions}>
              {secondaryAction !== undefined
                ? renderAction({
                    action: secondaryAction,
                    isPrimary: false,
                    theme,
                    styles,
                  })
                : null}

              {primaryAction !== undefined
                ? renderAction({
                    action: primaryAction,
                    isPrimary: true,
                    theme,
                    styles,
                  })
                : null}
            </View>
          ) : null}
        </Pressable>
      </Pressable>
    </RNModal>
  );
}

function renderAction({
  action,
  isPrimary,
  theme,
  styles,
}: {
  action: ModalAction & { variant?: 'primary' | 'danger' };
  isPrimary: boolean;
  theme: Theme;
  styles: ReturnType<typeof createStyles>;
}) {
  const loading = action.loading === true;
  const disabled = loading || action.disabled === true;
  const variantStyle = isPrimary
    ? action.variant === 'danger'
      ? styles.dangerButton
      : styles.primaryButton
    : styles.secondaryButton;
  const textStyle = isPrimary ? styles.primaryButtonText : styles.secondaryButtonText;
  const spinnerColor = isPrimary ? theme.colors.text.inverse : theme.colors.text.primary;

  return (
    <Pressable
      onPress={action.onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled, busy: loading }}
      style={({ pressed }) => [
        styles.actionButton,
        variantStyle,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
      ]}
    >
      {loading ? (
        <View style={styles.actionContent}>
          <ActivityIndicator color={spinnerColor} />
          <Text style={textStyle}>{action.label}</Text>
        </View>
      ) : (
        <Text style={textStyle}>{action.label}</Text>
      )}
    </Pressable>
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
    actionContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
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
    buttonDisabled: {
      opacity: 0.6,
    },
    buttonPressed: {
      opacity: 0.85,
    },
  });
}
