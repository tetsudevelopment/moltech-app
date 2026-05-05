import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { ArrowLeft, Flashlight } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { useTheme } from '@/hooks/ui/useTheme';
import { useCurrentUser } from '@/queries/auth.queries';

import type { Theme } from '@/theme';

const SCAN_DURATION_MS = 2000;
const CAMERA_INIT_DELAY_MS = 1500;
const FRAME_WIDTH_RATIO = 0.85;
// Standard credit card aspect ratio (85.60mm × 53.98mm)
const FRAME_ASPECT_RATIO = 1.586;

const SIMULATED_CARD = {
  numero: '4111111111111111', // Visa test card, passes Luhn
  expiry: '1227', // MM/AA → 12/27
};

export default function ScanCardScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('scanCard');
  const router = useRouter();
  const user = useCurrentUser();

  const [permission, requestPermission] = useCameraPermissions();
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  // Auto-prompt for permission on mount when it can still be requested.
  // canAskAgain is true while status is 'undetermined' (and on iOS until the
  // user explicitly denies). Once granted or permanently denied, this is a
  // no-op since canAskAgain becomes false.
  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      void requestPermission();
    }
  }, [permission, requestPermission]);

  const handleBack = () => {
    router.back();
  };

  const handleManualEntry = () => {
    router.back();
  };

  const handleCancel = () => {
    router.back();
  };

  const toggleFlashlight = () => {
    setFlashlightOn((prev) => !prev);
  };

  // Simulated OCR: after camera shows for a moment, run a "scanning" state
  // for SCAN_DURATION_MS, then navigate back with hardcoded data.
  // Real OCR (when integrated): replace this with vision-camera or a
  // provider SDK callback that yields actual card data.
  useEffect(() => {
    if (!permission?.granted || isScanning) {
      return undefined;
    }
    const initTimer = setTimeout(() => {
      setIsScanning(true);
      const scanTimer = setTimeout(() => {
        const titular = user ? `${user.nombres} ${user.apellidos}`.toUpperCase() : 'TITULAR';
        router.replace({
          pathname: '/(tabs)/pagos',
          params: {
            scannedTitular: titular,
            scannedNumero: SIMULATED_CARD.numero,
            scannedExpiry: SIMULATED_CARD.expiry,
          },
        });
      }, SCAN_DURATION_MS);
      // Cleanup for inner timer if the effect tears down mid-scan
      return () => clearTimeout(scanTimer);
    }, CAMERA_INIT_DELAY_MS);
    return () => clearTimeout(initTimer);
  }, [permission?.granted, isScanning, router, user]);

  if (permission === null) {
    return (
      <SafeAreaView style={styles.safeLoading}>
        <ActivityIndicator size="large" color={theme.colors.text.brand} />
        <Text style={styles.loadingText}>{t('permissionLoading')}</Text>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.safeDenied} edges={['top', 'bottom']}>
        <View style={styles.deniedContent}>
          <Text style={styles.deniedTitle}>{t('permissionDenied.title')}</Text>
          <Text style={styles.deniedMessage}>{t('permissionDenied.message')}</Text>
        </View>
        <View style={styles.deniedActions}>
          <Pressable
            onPress={handleManualEntry}
            accessibilityRole="button"
            style={({ pressed }) => [styles.primaryActionBtn, pressed && styles.btnPressed]}
          >
            <Text style={styles.primaryActionText}>{t('permissionDenied.manualEntry')}</Text>
          </Pressable>
          <Pressable
            onPress={handleCancel}
            accessibilityRole="button"
            style={({ pressed }) => [styles.secondaryActionBtn, pressed && styles.btnPressed]}
          >
            <Text style={styles.secondaryActionText}>{t('permissionDenied.cancel')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.fullscreen}>
      <CameraView style={StyleSheet.absoluteFillObject} facing="back" enableTorch={flashlightOn} />

      <SafeAreaView style={styles.topBarSafe} edges={['top']}>
        <View style={styles.topBar}>
          <Pressable
            onPress={handleBack}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t('header.back')}
            style={styles.iconButton}
          >
            <ArrowLeft size={24} color={theme.colors.text.primary} />
          </Pressable>
          <View style={styles.logoBox}>
            <MoltechLogo width={80} height={28} />
          </View>
          <View style={styles.liveScanBadge}>
            <View style={styles.liveScanDot} />
            <Text style={styles.liveScanText}>{t('liveScan')}</Text>
          </View>
        </View>
      </SafeAreaView>

      <View style={styles.overlay}>
        <View style={styles.frameContainer}>
          <View style={styles.frame}>
            <View style={[styles.corner, styles.cornerTopLeft]} />
            <View style={[styles.corner, styles.cornerTopRight]} />
            <View style={[styles.corner, styles.cornerBottomLeft]} />
            <View style={[styles.corner, styles.cornerBottomRight]} />
          </View>

          {isScanning ? (
            <View style={styles.scanningOverlay}>
              <ActivityIndicator size="large" color={theme.colors.text.inverse} />
              <Text style={styles.scanningText}>{t('scanning')}</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.instructionText}>{t('instruction')}</Text>
        <Text style={styles.subInstructionText}>{t('subInstruction')}</Text>

        <Pressable
          onPress={toggleFlashlight}
          accessibilityRole="button"
          accessibilityLabel="Flashlight"
          style={({ pressed }) => [
            styles.flashlightButton,
            flashlightOn && styles.flashlightButtonActive,
            pressed && styles.btnPressed,
          ]}
        >
          <Flashlight
            size={24}
            color={theme.colors.text.inverse}
            fill={flashlightOn ? theme.colors.text.inverse : 'none'}
          />
        </Pressable>
      </View>

      <SafeAreaView style={styles.bottomBarSafe} edges={['bottom']}>
        <View style={styles.bottomBar}>
          <Pressable
            onPress={handleManualEntry}
            accessibilityRole="button"
            style={({ pressed }) => [styles.manualBtn, pressed && styles.btnPressed]}
          >
            <Text style={styles.manualBtnText}>{t('manualEntry')}</Text>
          </Pressable>
          <Pressable
            onPress={handleCancel}
            accessibilityRole="button"
            style={({ pressed }) => [styles.cancelBtn, pressed && styles.btnPressed]}
          >
            <Text style={styles.cancelBtnText}>{t('cancel')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    fullscreen: {
      flex: 1,
      backgroundColor: theme.palette.secondary[1000],
    },
    safeLoading: {
      flex: 1,
      backgroundColor: theme.colors.bg.canvas,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[3],
    },
    loadingText: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    safeDenied: {
      flex: 1,
      backgroundColor: theme.colors.bg.canvas,
      paddingHorizontal: theme.spacing[5],
      paddingVertical: theme.spacing[6],
      justifyContent: 'space-between',
    },
    deniedContent: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[3],
    },
    deniedTitle: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
      textAlign: 'center',
    },
    deniedMessage: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
    deniedActions: {
      gap: theme.spacing[3],
    },
    primaryActionBtn: {
      backgroundColor: theme.colors.bg.brand,
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radii.md,
      alignItems: 'center',
    },
    primaryActionText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
    },
    secondaryActionBtn: {
      backgroundColor: theme.colors.bg.surface,
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radii.md,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    secondaryActionText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    topBarSafe: {
      backgroundColor: theme.colors.bg.surface,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[2],
    },
    iconButton: {
      width: 40,
      alignItems: 'flex-start',
    },
    logoBox: {
      flex: 1,
      alignItems: 'center',
    },
    liveScanBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
      borderWidth: 1,
      borderColor: theme.colors.text.primary,
      borderRadius: theme.radii.full,
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[1],
    },
    liveScanDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors.bg.brand,
    },
    liveScanText: {
      ...theme.typography.label.sm,
      color: theme.colors.text.primary,
      letterSpacing: 0.5,
    },
    overlay: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[3],
    },
    frameContainer: {
      width: `${FRAME_WIDTH_RATIO * 100}%`,
      aspectRatio: FRAME_ASPECT_RATIO,
      position: 'relative',
    },
    frame: {
      ...StyleSheet.absoluteFillObject,
    },
    corner: {
      position: 'absolute',
      width: 40,
      height: 40,
      borderColor: theme.colors.bg.brand,
    },
    cornerTopLeft: {
      top: 0,
      left: 0,
      borderTopWidth: 4,
      borderLeftWidth: 4,
      borderTopLeftRadius: theme.radii.md,
    },
    cornerTopRight: {
      top: 0,
      right: 0,
      borderTopWidth: 4,
      borderRightWidth: 4,
      borderTopRightRadius: theme.radii.md,
    },
    cornerBottomLeft: {
      bottom: 0,
      left: 0,
      borderBottomWidth: 4,
      borderLeftWidth: 4,
      borderBottomLeftRadius: theme.radii.md,
    },
    cornerBottomRight: {
      bottom: 0,
      right: 0,
      borderBottomWidth: 4,
      borderRightWidth: 4,
      borderBottomRightRadius: theme.radii.md,
    },
    scanningOverlay: {
      ...StyleSheet.absoluteFillObject,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[2],
      backgroundColor: 'rgba(0,0,0,0.5)',
    },
    scanningText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
    },
    instructionText: {
      ...theme.typography.body.lg,
      color: theme.colors.text.inverse,
      textAlign: 'center',
      paddingHorizontal: theme.spacing[5],
    },
    subInstructionText: {
      ...theme.typography.body.md,
      color: theme.colors.text.inverse,
      opacity: 0.7,
      textAlign: 'center',
      paddingHorizontal: theme.spacing[5],
    },
    flashlightButton: {
      width: 56,
      height: 56,
      borderRadius: theme.radii.md,
      borderWidth: 1,
      borderColor: theme.colors.text.inverse,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: theme.spacing[3],
    },
    flashlightButtonActive: {
      backgroundColor: 'rgba(255,255,255,0.15)',
    },
    btnPressed: {
      opacity: 0.7,
    },
    bottomBarSafe: {
      backgroundColor: theme.palette.secondary[1000],
    },
    bottomBar: {
      paddingHorizontal: theme.spacing[4],
      paddingBottom: theme.spacing[3],
      gap: theme.spacing[3],
    },
    manualBtn: {
      backgroundColor: theme.colors.bg.surface,
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radii.md,
      alignItems: 'center',
    },
    manualBtnText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    cancelBtn: {
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radii.md,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.text.inverse,
    },
    cancelBtnText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
    },
  });
}
