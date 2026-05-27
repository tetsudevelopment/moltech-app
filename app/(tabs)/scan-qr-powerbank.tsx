import { CameraView, PermissionStatus, useCameraPermissions } from 'expo-camera';
import * as Crypto from 'expo-crypto';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BatteryCharging, Flashlight, MapPin, X, Zap } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { powerBanksApi } from '@/api/endpoints/power-banks.api';
import { CameraPermissionDenied } from '@/components/feature/CameraPermissionDenied';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { CAMERA_INIT_DELAY_MS, SCAN_DURATION_MS } from '@/data/scan-qr-powerbank';
import { useTheme } from '@/hooks/ui/useTheme';
import { usePermissionRefresh } from '@/hooks/usePermissionRefresh';
import { useStations } from '@/queries/stations.queries';
import { adaptStation } from '@/utils/station-adapter';

import type { Theme } from '@/theme';

const FRAME_SIZE_RATIO = 0.7; // 70% of camera section

export default function ScanQrPowerbankScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('scanQrPowerbank');
  const { t: tCommon } = useTranslation('common');
  const router = useRouter();

  const params = useLocalSearchParams<{ stationId?: string }>();
  const { data: stationsData } = useStations();
  const rawStation = stationsData?.find((s) => s.id === params.stationId) ?? null;
  const station = rawStation != null ? adaptStation(rawStation) : null;

  const [permission, requestPermission, getPermission] = useCameraPermissions();
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [scanCompleted, setScanCompleted] = useState(false);

  useEffect(() => {
    if (permission?.status === PermissionStatus.UNDETERMINED && permission.canAskAgain) {
      void requestPermission();
    }
  }, [permission, requestPermission]);

  usePermissionRefresh(getPermission);

  // Simulated QR scan: after camera-init delay + scan window, mark as completed.
  // Real QR decoding would replace this with onBarcodeScanned from CameraView.
  useEffect(() => {
    if (!permission?.granted) return undefined;
    if (scanCompleted) return undefined;

    const timer = setTimeout(() => {
      setScanCompleted(true);
    }, CAMERA_INIT_DELAY_MS + SCAN_DURATION_MS);

    return () => clearTimeout(timer);
  }, [permission?.granted, scanCompleted]);

  const handleClose = () => {
    router.push('/(tabs)/escanear');
  };

  const handleRentNow = () => {
    if (!scanCompleted || station === null) return;

    const stationId = station.id;

    // Fetch available power banks for this station at scan time.
    // If the station drained between selection and scan, show an error and
    // route back instead of proceeding with a stale or fake id.
    void powerBanksApi.getAvailableForStation(stationId).then((powerBanks) => {
      const first = powerBanks[0];
      if (first === undefined) {
        Alert.alert(t('station.unavailableAlertTitle'), t('errors.stationDrained'), [
          { text: tCommon('ok'), style: 'default', onPress: handleClose },
        ]);
        return;
      }

      const idempotencyKey = Crypto.randomUUID();

      router.push({
        pathname: '/(tabs)/configurar-alquiler',
        params: {
          stationId,
          powerBankId: first.id,
          powerBankCode: first.code,
          idempotencyKey,
        },
      });
    });
  };

  const toggleFlashlight = () => {
    setFlashlightOn((prev) => !prev);
  };

  if (station === null) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>No se seleccionó ninguna estación.</Text>
          <Pressable
            onPress={handleClose}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.actionButton,
              styles.primaryAction,
              pressed && styles.btnPressed,
            ]}
          >
            <Text style={styles.primaryActionText}>{t('actions.backToMap')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (station.estado !== 'listo') {
    Alert.alert(t('station.unavailableAlertTitle'), t('station.unavailableAlertMessage'), [
      { text: tCommon('ok'), style: 'default', onPress: handleClose },
    ]);
    return null;
  }

  if (permission === null) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.text.brand} />
          <Text style={styles.loadingText}>{t('camera.permissionLoading')}</Text>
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
          message="Necesitamos acceso a tu cámara para escanear el código QR del powerbank y desbloquearlo."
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
      <ScrollView contentContainerStyle={styles.scroll}>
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
              accessibilityLabel="Cerrar"
              style={({ pressed }) => [styles.cameraIconButton, pressed && styles.btnPressed]}
            >
              <X size={20} color={theme.colors.text.inverse} />
            </Pressable>

            <View style={styles.cameraInstructions}>
              <Text style={styles.cameraInstructionTitle}>{t('camera.instruction')}</Text>
              <Text style={styles.cameraInstructionSub}>
                {scanCompleted ? t('camera.detected') : t('camera.scanning')}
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
          <View style={styles.stationRow}>
            <View style={styles.stationIconBox}>
              <BatteryCharging size={24} color={theme.colors.bg.brand} />
            </View>
            <View style={styles.stationInfo}>
              <Text style={styles.stationName}>{station.nombre}</Text>
              <View style={styles.stationLocation}>
                <MapPin size={14} color={theme.colors.icon.default} />
                <Text style={styles.stationLocationText}>{station.zona ?? 'Bogotá'}</Text>
              </View>
            </View>
            <View
              style={[
                styles.statusBadge,
                station.estado !== 'listo' && styles.statusBadgeUnavailable,
              ]}
            >
              <Text
                style={[
                  styles.statusBadgeText,
                  station.estado !== 'listo' && styles.statusBadgeTextUnavailable,
                ]}
              >
                {station.estado === 'listo'
                  ? t('station.online')
                  : station.estado === 'mantenimiento'
                    ? t('station.maintenance')
                    : t('station.offline')}
              </Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>{t('station.availableLabel')}</Text>
              <Text style={styles.statValue}>
                <Text style={styles.statValueAccent}>{station.disponibles}</Text>{' '}
                <Text style={styles.statValueSuffix}>
                  {t('station.available', { count: station.disponibles })}
                </Text>
              </Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>{t('station.rateLabel')}</Text>
              <Text style={styles.statValue}>
                <Text style={styles.statValueBold}>
                  ${station.precioPorHora.toLocaleString('es-CO')}
                </Text>{' '}
                <Text style={styles.statValueSuffix}>{t('station.rateSuffix')}</Text>
              </Text>
            </View>
          </View>

          <Pressable
            onPress={handleRentNow}
            disabled={!scanCompleted}
            accessibilityRole="button"
            accessibilityState={{ disabled: !scanCompleted }}
            style={({ pressed }) => [
              styles.actionButton,
              scanCompleted ? styles.primaryAction : styles.primaryActionDisabled,
              pressed && scanCompleted && styles.btnPressed,
            ]}
          >
            <Zap size={20} color={theme.colors.text.inverse} fill={theme.colors.text.inverse} />
            <Text style={styles.primaryActionText}>
              {scanCompleted ? t('actions.rentNow') : t('actions.rentNowDisabled')}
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
            <Text style={styles.secondaryActionText}>← {t('actions.backToMap')}</Text>
          </Pressable>

          {station.descripcion !== undefined ? (
            <View style={styles.infoSection}>
              <View style={styles.infoTitleRow}>
                <View style={styles.infoIconBox}>
                  <Text style={styles.infoIconText}>i</Text>
                </View>
                <Text style={styles.infoTitle}>{t('station.infoTitle')}</Text>
              </View>
              <Text style={styles.infoBody}>{station.descripcion}</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.colors.bg.canvas },
    scroll: { paddingBottom: theme.spacing[4] },
    loadingContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[3],
    },
    loadingText: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[2],
      backgroundColor: theme.colors.bg.surface,
    },
    headerSide: { width: 40 },
    logoBox: { flex: 1, alignItems: 'center' },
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
      width: '100%',
      aspectRatio: 1,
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
    cornerTopLeft: {
      top: 0,
      left: 0,
      borderTopWidth: 4,
      borderLeftWidth: 4,
    },
    cornerTopRight: {
      top: 0,
      right: 0,
      borderTopWidth: 4,
      borderRightWidth: 4,
    },
    cornerBottomLeft: {
      bottom: 0,
      left: 0,
      borderBottomWidth: 4,
      borderLeftWidth: 4,
    },
    cornerBottomRight: {
      bottom: 0,
      right: 0,
      borderBottomWidth: 4,
      borderRightWidth: 4,
    },

    panel: {
      backgroundColor: theme.colors.bg.surface,
      borderTopLeftRadius: theme.radii.lg,
      borderTopRightRadius: theme.radii.lg,
      marginTop: -theme.spacing[4],
      paddingHorizontal: theme.spacing[4],
      paddingTop: theme.spacing[4],
      paddingBottom: theme.spacing[4],
      gap: theme.spacing[4],
    },
    stationRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.spacing[3],
    },
    stationIconBox: {
      width: 56,
      height: 56,
      borderRadius: theme.radii.md,
      backgroundColor: theme.colors.bg.canvas,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stationInfo: {
      flex: 1,
      gap: theme.spacing[1],
    },
    stationName: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
    },
    stationLocation: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[1],
    },
    stationLocationText: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
    },
    statusBadge: {
      backgroundColor: theme.colors.status.successTint,
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[1],
      borderRadius: theme.radii.full,
    },
    statusBadgeUnavailable: {
      backgroundColor: theme.colors.status.errorTint,
    },
    statusBadgeText: {
      ...theme.typography.label.sm,
      color: theme.colors.status.successDark,
      letterSpacing: 0.5,
    },
    statusBadgeTextUnavailable: {
      color: theme.colors.status.error,
    },

    statsRow: {
      flexDirection: 'row',
      gap: theme.spacing[3],
    },
    statCard: {
      flex: 1,
      backgroundColor: theme.colors.bg.canvas,
      padding: theme.spacing[3],
      borderRadius: theme.radii.lg,
      gap: theme.spacing[1],
    },
    statLabel: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
    },
    statValue: {
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
    },
    statValueAccent: {
      ...theme.typography.heading.md,
      color: theme.colors.text.brand,
    },
    statValueBold: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
    },
    statValueSuffix: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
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
    btnPressed: {
      opacity: 0.85,
    },

    infoSection: {
      paddingTop: theme.spacing[4],
      borderTopWidth: 1,
      borderTopColor: theme.colors.border.default,
      gap: theme.spacing[2],
    },
    infoTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    infoIconBox: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: theme.colors.bg.brand,
      alignItems: 'center',
      justifyContent: 'center',
    },
    infoIconText: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.inverse,
    },
    infoTitle: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    infoBody: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      lineHeight: 22,
    },
  });
}
