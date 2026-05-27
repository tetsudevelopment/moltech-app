import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NotificationBellButton } from '@/components/feature/NotificationBellButton';
import { PromoBanner } from '@/components/feature/PromoBanner';
import { StationBottomSheet } from '@/components/feature/StationBottomSheet';
import { WhatsAppButton } from '@/components/feature/WhatsAppButton';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { useTheme } from '@/hooks/ui/useTheme';
import { useUserLocation } from '@/hooks/useUserLocation';
import { useStations } from '@/queries/stations.queries';
import { getDistanceKm } from '@/utils/geo-distance';
import { adaptStation } from '@/utils/station-adapter';

import type { Station } from '@/data/stations';
import type { Theme } from '@/theme';

const INITIAL_REGION = {
  latitude: 4.6097,
  longitude: -74.0817,
  latitudeDelta: 0.15,
  longitudeDelta: 0.15,
};

// Delay before applying the camera animation so the MapView finishes its
// initial layout — without this, animateToRegion can run on a 0×0 viewport
// and the animation gets dropped.
const FIT_INITIAL_DELAY_MS = 300;
const FIT_ANIMATION_MS = 500;

/**
 * Compute map zoom delta based on distance to nearest station.
 * Smaller delta = closer zoom. Always keeps user in center with the
 * nearest station visible.
 */
function computeMapDelta(nearestKm: number): number {
  if (nearestKm < 1) return 0.02; // very close: tight zoom (~1.5 km square)
  if (nearestKm < 3) return 0.05; // close: medium zoom (~5 km square)
  if (nearestKm < 5) return 0.1; // medium: wider zoom (~11 km square)
  return 0.2; // far: wide enough to show nearest
}

export default function EscanearScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const router = useRouter();
  const userLocation = useUserLocation();
  const { t } = useTranslation('escanear');

  const { data: stationsData, isLoading, isError } = useStations();

  // Adapt API stations to the UI Station shape.
  const stations = useMemo<Station[]>(() => (stationsData ?? []).map(adaptStation), [stationsData]);

  const mapRef = useRef<MapView>(null);
  // True once the user manually selects a station. Until then, auto-select
  // keeps refreshing to the nearest as GPS refines (e.g. lastKnown → current).
  const hasUserTappedRef = useRef(false);

  const [bannerVisible, setBannerVisible] = useState(true);
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);

  // Stations with computed distance from user, sorted nearest-first.
  // In fallback mode we skip real-distance computation so all stations
  // render at their adapter-default distanciaMetros (0), and sort order
  // is left as-is from the API.
  const stationsWithDistance = useMemo(() => {
    if (userLocation.isFallback) {
      return stations.map((station) => ({
        ...station,
        distanceKm: Number.POSITIVE_INFINITY,
      }));
    }
    const withDistance = stations.map((station) => {
      const distanceKm = getDistanceKm(
        userLocation.latitude,
        userLocation.longitude,
        station.latitude,
        station.longitude,
      );
      return {
        ...station,
        distanciaMetros: Math.round(distanceKm * 1000),
        distanceKm,
      };
    });
    return withDistance.sort((a, b) => a.distanceKm - b.distanceKm);
  }, [stations, userLocation.isFallback, userLocation.latitude, userLocation.longitude]);

  // Auto-select the nearest station whenever GPS coords change. Stops as
  // soon as the user manually taps a different station.
  useEffect(() => {
    if (hasUserTappedRef.current) return;
    if (userLocation.isFallback) return;
    const nearest = stationsWithDistance[0];
    if (nearest === undefined) return;
    setSelectedStation(nearest);
  }, [stationsWithDistance, userLocation.isFallback]);

  // Camera always centers on the user; zoom is adaptive based on distance to
  // the nearest station.
  useEffect(() => {
    if (userLocation.isFallback) return undefined;
    const nearest = stationsWithDistance[0];
    if (nearest === undefined) return undefined;

    const delta = computeMapDelta(nearest.distanceKm);

    const timer = setTimeout(() => {
      mapRef.current?.animateToRegion(
        {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: delta,
          longitudeDelta: delta,
        },
        FIT_ANIMATION_MS,
      );
    }, FIT_INITIAL_DELAY_MS);

    return () => clearTimeout(timer);
  }, [
    userLocation.isFallback,
    userLocation.latitude,
    userLocation.longitude,
    stationsWithDistance,
  ]);

  const handleStationPress = (station: Station) => {
    setSelectedStation(station);
    hasUserTappedRef.current = true;
  };

  const handleUnlock = () => {
    if (selectedStation === null) return;
    router.push({
      pathname: '/(tabs)/scan-qr-powerbank',
      params: { stationId: selectedStation.id },
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerSide} />
        <MoltechLogo width={150} height={50} />
        <View style={styles.headerSide}>
          <NotificationBellButton />
        </View>
      </View>

      <View style={styles.bannerWrapper}>
        <PromoBanner visible={bannerVisible} onClose={() => setBannerVisible(false)} />
      </View>

      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={INITIAL_REGION}
          showsUserLocation={!userLocation.isFallback}
          showsMyLocationButton={false}
        >
          {stationsWithDistance.map((station) => (
            <Marker
              key={station.id}
              coordinate={{
                latitude: station.latitude,
                longitude: station.longitude,
              }}
              onPress={() => handleStationPress(station)}
              pinColor={theme.colors.bg.brand}
              title={station.nombre}
            />
          ))}
        </MapView>

        {isLoading && (
          <View style={styles.mapOverlay}>
            <ActivityIndicator size="large" color={theme.colors.bg.brand} />
            <Text style={styles.mapOverlayText}>{t('map.loading')}</Text>
          </View>
        )}

        {isError && (
          <View style={styles.mapOverlay}>
            <Text style={styles.mapOverlayText}>{t('map.error')}</Text>
          </View>
        )}

        <View style={styles.whatsappWrapper}>
          <WhatsAppButton />
        </View>
      </View>

      <StationBottomSheet station={selectedStation} onUnlock={handleUnlock} />
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: theme.colors.bg.canvas,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[2],
      backgroundColor: theme.colors.bg.surface,
    },
    headerSide: {
      width: 40,
      alignItems: 'flex-end',
    },
    bannerWrapper: {
      zIndex: 10,
      paddingHorizontal: theme.spacing[4],
      paddingTop: theme.spacing[3],
    },
    mapContainer: {
      flex: 1,
      position: 'relative',
    },
    map: {
      ...StyleSheet.absoluteFillObject,
    },
    whatsappWrapper: {
      position: 'absolute',
      bottom: theme.spacing[5],
      alignSelf: 'center',
    },
    mapOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: theme.colors.bg.canvas + 'CC', // 80% opacity
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[3],
    },
    mapOverlayText: {
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
      textAlign: 'center',
      paddingHorizontal: theme.spacing[4],
    },
  });
}
