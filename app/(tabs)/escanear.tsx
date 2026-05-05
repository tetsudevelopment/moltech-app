import { Bell } from 'lucide-react-native';
import { useState } from 'react';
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

import type { Station } from '@/data/stations';
import type { Theme } from '@/theme';

const INITIAL_REGION = {
  latitude: 4.6097,
  longitude: -74.0817,
  latitudeDelta: 0.15,
  longitudeDelta: 0.15,
};

export default function EscanearScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const userLocation = useUserLocation();

  const [bannerVisible, setBannerVisible] = useState(true);
  const [selectedStation, setSelectedStation] = useState<Station | null>(MOCK_STATIONS[0] ?? null);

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
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={INITIAL_REGION}
          showsUserLocation={!userLocation.isFallback}
          showsMyLocationButton={false}
        >
          {MOCK_STATIONS.map((station) => (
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
