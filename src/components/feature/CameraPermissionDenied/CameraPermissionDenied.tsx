import { ArrowLeft, Camera, CameraOff } from 'lucide-react-native';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

interface CameraPermissionDeniedProps {
  /**
   * Custom message explaining why the camera is needed in this context.
   * Example: "para escanear tu tarjeta de crédito" or "para escanear el código QR".
   */
  message: string;
  /**
   * Whether the OS still allows the prompt to be shown again.
   * If true, button calls onRequestPermission(). If false, opens Settings.
   */
  canAskAgain: boolean;
  /**
   * Called when the user taps the primary action AND canAskAgain is true.
   * Should invoke the actual permission request flow.
   */
  onRequestPermission: () => void;
  /**
   * Called when the user taps the back button.
   */
  onBack: () => void;
}

export function CameraPermissionDenied({
  message,
  canAskAgain,
  onRequestPermission,
  onBack,
}: CameraPermissionDeniedProps) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('cameraPermission');

  const handlePrimaryAction = useCallback(() => {
    if (canAskAgain) {
      onRequestPermission();
    } else {
      void Linking.openSettings();
    }
  }, [canAskAgain, onRequestPermission]);

  return (
    <View style={styles.container}>
      <View style={styles.iconWrapper}>
        <View style={styles.iconCircle}>
          <CameraOff size={56} color={theme.colors.bg.brand} strokeWidth={2} />
        </View>
      </View>

      <View style={styles.textBlock}>
        <Text style={styles.title}>{t('title')}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>

      {!canAskAgain ? (
        <View style={styles.instructionsCard}>
          <Text style={styles.instructionsTitle}>{t('instructions.title')}</Text>
          <View style={styles.stepsList}>
            <View style={styles.step}>
              <View style={styles.stepBullet}>
                <Text style={styles.stepBulletText}>1</Text>
              </View>
              <Text style={styles.stepText}>{t('instructions.step1')}</Text>
            </View>
            <View style={styles.step}>
              <View style={styles.stepBullet}>
                <Text style={styles.stepBulletText}>2</Text>
              </View>
              <Text style={styles.stepText}>{t('instructions.step2')}</Text>
            </View>
            <View style={styles.step}>
              <View style={styles.stepBullet}>
                <Text style={styles.stepBulletText}>3</Text>
              </View>
              <Text style={styles.stepText}>{t('instructions.step3')}</Text>
            </View>
          </View>
        </View>
      ) : null}

      <Pressable
        onPress={handlePrimaryAction}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.actionButton,
          styles.primaryAction,
          pressed && styles.btnPressed,
        ]}
      >
        <Camera size={20} color={theme.colors.text.inverse} />
        <Text style={styles.primaryActionText}>
          {canAskAgain ? t('actions.grant') : t('actions.openSettings')}
        </Text>
      </Pressable>

      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.actionButton,
          styles.secondaryAction,
          pressed && styles.btnPressed,
        ]}
      >
        <ArrowLeft size={20} color={theme.colors.text.primary} />
        <Text style={styles.secondaryActionText}>{t('actions.back')}</Text>
      </Pressable>
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: theme.spacing[5],
      paddingVertical: theme.spacing[5],
      gap: theme.spacing[4],
      justifyContent: 'center',
    },
    iconWrapper: {
      alignItems: 'center',
      paddingVertical: theme.spacing[3],
    },
    iconCircle: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: theme.colors.bg.surface,
      borderWidth: 2,
      borderColor: theme.colors.bg.brand,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textBlock: {
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    title: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
      textAlign: 'center',
    },
    message: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      textAlign: 'center',
      lineHeight: 22,
    },
    instructionsCard: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      padding: theme.spacing[4],
      gap: theme.spacing[3],
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    instructionsTitle: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    stepsList: {
      gap: theme.spacing[2],
    },
    step: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.spacing[3],
    },
    stepBullet: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: theme.colors.bg.brand,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepBulletText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
      fontSize: 13,
      lineHeight: 16,
    },
    stepText: {
      flex: 1,
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
      lineHeight: 22,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[2],
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radii.md,
    },
    primaryAction: {
      backgroundColor: theme.colors.bg.brand,
    },
    primaryActionText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
    },
    secondaryAction: {
      backgroundColor: theme.colors.bg.surface,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    secondaryActionText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    btnPressed: {
      opacity: 0.85,
    },
  });
}
