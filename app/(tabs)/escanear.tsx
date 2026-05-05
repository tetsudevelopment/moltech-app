import { Bell } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PromoBanner } from '@/components/feature/PromoBanner';
import { StationBottomSheet } from '@/components/feature/StationBottomSheet';
import { WhatsAppButton } from '@/components/feature/WhatsAppButton';
import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { MOCK_STATIONS } from '@/data/stations';
import { useTheme } from '@/hooks/ui/useTheme';
import { useUserLocation } from '@/hooks/useUserLocation';
import { getDistanceKm } from '@/utils/geo-distance';

import type { Station } from '@/data/stations';
import type { Theme } from '@/theme';

const INITIAL_REGION = {
  latitude: 4.6097,
  longitude: -74.0817,
  latitudeDelta: 0.15,
  longitudeDelta: 0.15,
};

// Adaptive auto-fit thresholds.
// - If the nearest station is closer than NEAR_THRESHOLD_KM, fit camera to
//   user + every station within NEAR_RADIUS_KM (cluster view).
// - Otherwise, fit camera to user + nearest station only (long-distance view).
const NEAR_THRESHOLD_KM = 5;
const NEAR_RADIUS_KM = 10;
// Delay before applying the fit so the MapView finishes its initial layout —
// without this, fitToCoordinates can run on a 0×0 viewport and miss.
const FIT_INITIAL_DELAY_MS = 500;
// Edge padding tuned so pins don't sit under header (top), bottom sheet +
// WhatsApp button + tab bar (bottom), or screen edges (left/right).
const FIT_EDGE_PADDING = { top: 100, right: 50, bottom: 250, left: 50 };

export default function EscanearScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const userLocation = useUserLocation();

  const mapRef = useRef<MapView>(null);
  const hasAutoSelectedRef = useRef(false);

  const [bannerVisible, setBannerVisible] = useState(true);
  const [selectedStation, setSelectedStation] = useState<Station | null>(MOCK_STATIONS[0] ?? null);

  // Stations with computed distance from user, sorted nearest-first.
  // When GPS is real, distanciaMetros is overridden with the live value so
  // the bottom sheet shows the actual distance. On fallback we keep the
  // hardcoded value (otherwise every station's distance to "Bogotá downtown"
  // would replace the curated mock distances).
  const stationsWithDistance = useMemo(() => {
    const withDistance = MOCK_STATIONS.map((station) => {
      const distanceKm = getDistanceKm(
        userLocation.latitude,
        userLocation.longitude,
        station.latitude,
        station.longitude,
      );
      return {
        ...station,
        distanciaMetros: userLocation.isFallback
          ? station.distanciaMetros
          : Math.round(distanceKm * 1000),
        distanceKm,
      };
    });
    return withDistance.sort((a, b) => a.distanceKm - b.distanceKm);
  }, [userLocation.latitude, userLocation.longitude, userLocation.isFallback]);

  // Auto-select the nearest station once, the first time real GPS resolves.
  // After that the user's manual taps are preserved.
  useEffect(() => {
    if (hasAutoSelectedRef.current) return;
    if (userLocation.isFallback) return;
    const nearest = stationsWithDistance[0];
    if (nearest === undefined) return;
    setSelectedStation(nearest);
    hasAutoSelectedRef.current = true;
  }, [stationsWithDistance, userLocation.isFallback]);

  // Adaptive camera fit based on user proximity to stations.
  useEffect(() => {
    if (userLocation.isFallback) return undefined;
    if (stationsWithDistance.length === 0) return undefined;

    const nearest = stationsWithDistance[0];
    if (nearest === undefined) return undefined;

    const coordsToFit = [{ latitude: userLocation.latitude, longitude: userLocation.longitude }];

    if (nearest.distanceKm < NEAR_THRESHOLD_KM) {
      stationsWithDistance
        .filter((s) => s.distanceKm <= NEAR_RADIUS_KM)
        .forEach((s) => {
          coordsToFit.push({ latitude: s.latitude, longitude: s.longitude });
        });
    } else {
      coordsToFit.push({ latitude: nearest.latitude, longitude: nearest.longitude });
    }

    const timer = setTimeout(() => {
      mapRef.current?.fitToCoordinates(coordsToFit, {
        edgePadding: FIT_EDGE_PADDING,
        animated: true,
      });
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
  };

  const handleUnlock = () => {
    // TODO(14-D): navigate to the QR scanner screen with selectedStation context.
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerSide} />
        <MoltechLogo width={150} height={50} />
        <View style={styles.headerSide}>
          <Pressable hitSlop={12} accessibilityRole="button" accessibilityLabel="Notificaciones">
            <Bell size={24} color={theme.colors.icon.default} />
          </Pressable>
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
  });
}
