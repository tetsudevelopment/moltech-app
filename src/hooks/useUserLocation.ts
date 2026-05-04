import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

import { FALLBACK_LOCATION } from '@/data/stations';

interface UserLocation {
  latitude: number;
  longitude: number;
  isFallback: boolean;
  permissionStatus: 'granted' | 'denied' | 'undetermined' | 'loading';
}

const INITIAL_STATE: UserLocation = {
  ...FALLBACK_LOCATION,
  isFallback: true,
  permissionStatus: 'loading',
};

export function useUserLocation(): UserLocation {
  const [location, setLocation] = useState<UserLocation>(INITIAL_STATE);

  useEffect(() => {
    let cancelled = false;

    async function loadLocation() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (cancelled) return;

        if (status !== Location.PermissionStatus.GRANTED) {
          setLocation({
            ...FALLBACK_LOCATION,
            isFallback: true,
            permissionStatus: 'denied',
          });
          return;
        }

        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (cancelled) return;

        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          isFallback: false,
          permissionStatus: 'granted',
        });
      } catch (error) {
        if (cancelled) return;
        // expo-location not available (e.g., Expo Go without dev client)
        // or other failure. Use fallback.
        console.warn('useUserLocation: failed to get location', error);
        setLocation({
          ...FALLBACK_LOCATION,
          isFallback: true,
          permissionStatus: 'denied',
        });
      }
    }

    void loadLocation();

    return () => {
      cancelled = true;
    };
  }, []);

  return location;
}
