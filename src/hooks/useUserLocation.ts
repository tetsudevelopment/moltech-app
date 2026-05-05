import { useEffect, useState } from 'react';

import { FALLBACK_LOCATION } from '@/data/stations';

import type * as ExpoLocationType from 'expo-location';

interface UserLocation {
  latitude: number;
  longitude: number;
  isFallback: boolean;
  permissionStatus: 'granted' | 'denied' | 'undetermined' | 'loading' | 'unavailable';
}

const INITIAL_STATE: UserLocation = {
  ...FALLBACK_LOCATION,
  isFallback: true,
  permissionStatus: 'loading',
};

/**
 * Get user's current location.
 *
 * Uses lazy require pattern: if expo-location native module isn't
 * compiled into the build, falls back to hardcoded Bogotá downtown.
 * Once expo-location is compiled (build with native module), real GPS
 * permissions and location work.
 *
 * Fallback paths:
 * - Native module unavailable → fallback (Bogotá), status 'unavailable'.
 * - Permission denied → fallback (Bogotá), status 'denied'.
 * - GPS query fails → fallback, status 'denied'.
 * - All OK → real location, status 'granted'.
 */
export function useUserLocation(): UserLocation {
  const [location, setLocation] = useState<UserLocation>(INITIAL_STATE);

  useEffect(() => {
    let cancelled = false;

    async function loadLocation() {
      let Location: typeof ExpoLocationType | null = null;
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        Location = require('expo-location') as typeof ExpoLocationType;
      } catch {
        if (cancelled) return;
        setLocation({
          ...FALLBACK_LOCATION,
          isFallback: true,
          permissionStatus: 'unavailable',
        });
        return;
      }

      try {
        const permission = await Location.requestForegroundPermissionsAsync();

        if (cancelled) return;

        if (!permission.granted) {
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
