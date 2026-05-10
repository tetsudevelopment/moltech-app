import { CameraView, PermissionStatus, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { Flashlight, MapPin, X } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CameraPermissionDenied } from '@/components/feature/CameraPermissionDenied';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { CAMERA_INIT_DELAY_MS, SCAN_DURATION_MS } from '@/data/scan-qr-powerbank';
import { useTheme } from '@/hooks/ui/useTheme';
import { useAndroidBackHandler } from '@/hooks/useAndroidBackHandler';
import { usePermissionRefresh } from '@/hooks/usePermissionRefresh';
import { useActiveRentalStore } from '@/stores/active-rental.store';

import type { Theme } from '@/theme';

const FRAME_SIZE_RATIO = 0.7;

export default function ScanQrReturnScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('devolverPowerbank');
  const router = useRouter();

  const rental = useActiveRentalStore((s) => s.rental);
  const [permission, requestPermission, getPermission] = useCameraPermissions();
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [scanCompleted, setScanCompleted] = useState(false);

  useEffect(() => {
    if (permission?.status === PermissionStatus.UNDETERMINED && permission.canAskAgain) {
      void requestPermission();
    }
  }, [permission, requestPermission]);

  usePermissionRefresh(getPermission);

  useEffect(() => {
    if (!permission?.granted) return undefined;
    if (scanCompleted) return undefined;
    if (rental === null) return undefined;

    const timer = setTimeout(() => {
      setScanCompleted(true);
    }, CAMERA_INIT_DELAY_MS + SCAN_DURATION_MS);

    return () => clearTimeout(timer);
  }, [permission?.granted, scanCompleted, rental]);

  // The Tabs navigator has no Stack to pop, so we explicitly route back
  // to the parent (alquiler-activo, the only screen that pushes here).
  const handleClose = useCallback(() => {
    router.push('/(tabs)/alquiler-activo');
  }, [router]);

  useAndroidBackHandler(handleClose);

  const handleConfirm = () => {
    if (!scanCompleted || rental === null) return;
    router.push('/(tabs)/recibo-final');
  };

  const toggleFlashlight = () => {
    setFlashlightOn((prev) => !prev);
  };

  if (rental === null) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>No hay un alquiler activo para devolver.</Text>
          <Pressable
            onPress={() => router.push('/(tabs)/escanear')}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.actionButton,
              styles.primaryAction,
              pressed && styles.btnPressed,
            ]}
          >
            <Text style={styles.primaryActionText}>Volver al Mapa</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (permission === null) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.text.brand} />
        </View>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <View style={styles.headerSide} />
          <View style={styles.logoBox}>
            <MoltechLogo width={120} height={36} />
          </View>
          <View style={styles.headerSide} />
        </View>

        <CameraPermissionDenied
          message="Necesitamos acceso a tu cámara para escanear el código QR del kiosko y confirmar tu devolución."
          canAskAgain={permission.canAskAgain}
          onRequestPermission={() => {
            void requestPermission();
          }}
          onBack={handleClose}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.cameraSection}>
        <CameraView
          style={StyleSheet.absoluteFillObject}
          facing="back"
          enableTorch={flashlightOn}
        />

        <View style={styles.cameraTopBar}>
          <Pressable
            onPress={handleClose}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Cancelar"
            style={({ pressed }) => [styles.cameraIconButton, pressed && styles.btnPressed]}
          >
            <X size={20} color={theme.colors.text.inverse} />
          </Pressable>

          <View style={styles.cameraInstructions}>
            <Text style={styles.cameraInstructionTitle}>
              {t('scan.instruction', { stationName: rental.stationName })}
            </Text>
            <Text style={styles.cameraInstructionSub}>
              {scanCompleted ? t('scan.detected') : t('scan.scanning')}
            </Text>
          </View>

          <Pressable
            onPress={toggleFlashlight}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Linterna"
            style={({ pressed }) => [
              styles.cameraIconButton,
              flashlightOn && styles.cameraIconButtonActive,
              pressed && styles.btnPressed,
            ]}
          >
            <Flashlight
              size={20}
              color={theme.colors.text.inverse}
              fill={flashlightOn ? theme.colors.text.inverse : 'none'}
            />
          </Pressable>
        </View>

        <View style={styles.frameWrapper} pointerEvents="none">
          <View style={styles.frame}>
            <View style={[styles.corner, styles.cornerTopLeft]} />
            <View style={[styles.corner, styles.cornerTopRight]} />
            <View style={[styles.corner, styles.cornerBottomLeft]} />
            <View style={[styles.corner, styles.cornerBottomRight]} />
          </View>
        </View>
      </View>

      <View style={styles.panel}>
        <View style={styles.validationRow}>
          <MapPin size={16} color={theme.colors.icon.default} />
          <Text style={styles.validationText}>
            {t('scan.validation', { stationName: rental.stationName })}
          </Text>
        </View>

        <Pressable
          onPress={handleConfirm}
          disabled={!scanCompleted}
          accessibilityRole="button"
          accessibilityState={{ disabled: !scanCompleted }}
          style={({ pressed }) => [
            styles.actionButton,
            scanCompleted ? styles.primaryAction : styles.primaryActionDisabled,
            pressed && scanCompleted && styles.btnPressed,
          ]}
        >
          <Text style={styles.primaryActionText}>
            {scanCompleted ? t('scan.confirm') : t('scan.confirmDisabled')}
          </Text>
        </Pressable>

        <Pressable
          onPress={handleClose}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.actionButton,
            styles.secondaryAction,
            pressed && styles.btnPressed,
          ]}
        >
          <Text style={styles.secondaryActionText}>{t('scan.cancel')}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.colors.bg.canvas },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[2],
      backgroundColor: theme.colors.bg.surface,
    },
    headerSide: { width: 40, alignItems: 'flex-end' },
    logoBox: { flex: 1, alignItems: 'center' },
    loadingContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    errorContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing[5],
      gap: theme.spacing[4],
    },
    errorText: {
      ...theme.typography.body.lg,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
    cameraSection: {
      flex: 1,
      backgroundColor: theme.palette.secondary[1000],
      position: 'relative',
      overflow: 'hidden',
    },
    cameraTopBar: {
      position: 'absolute',
      top: theme.spacing[3],
      left: 0,
      right: 0,
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing[4],
      zIndex: 10,
    },
    cameraIconButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(0,0,0,0.5)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    cameraIconButtonActive: {
      backgroundColor: 'rgba(255,255,255,0.25)',
    },
    cameraInstructions: {
      flex: 1,
      alignItems: 'center',
      gap: 2,
      paddingHorizontal: theme.spacing[2],
    },
    cameraInstructionTitle: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
      textAlign: 'center',
    },
    cameraInstructionSub: {
      ...theme.typography.body.sm,
      color: theme.colors.text.inverse,
      opacity: 0.85,
      textAlign: 'center',
    },
    frameWrapper: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    frame: {
      width: `${FRAME_SIZE_RATIO * 100}%`,
      aspectRatio: 1,
    },
    corner: {
      position: 'absolute',
      width: 40,
      height: 40,
      borderColor: theme.colors.bg.brand,
    },
    cornerTopLeft: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4 },
    cornerTopRight: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4 },
    cornerBottomLeft: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4 },
    cornerBottomRight: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4 },
    panel: {
      backgroundColor: theme.colors.bg.surface,
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[4],
      gap: theme.spacing[3],
      borderTopLeftRadius: theme.radii.lg,
      borderTopRightRadius: theme.radii.lg,
    },
    validationRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.spacing[2],
      backgroundColor: theme.colors.bg.canvas,
      padding: theme.spacing[3],
      borderRadius: theme.radii.md,
    },
    validationText: {
      flex: 1,
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
      lineHeight: 20,
    },
    actionButton: {
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radii.md,
      alignItems: 'center',
    },
    primaryAction: {
      backgroundColor: theme.colors.bg.brand,
    },
    primaryActionDisabled: {
      backgroundColor: theme.colors.border.default,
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
    btnPressed: { opacity: 0.85 },
  });
}
