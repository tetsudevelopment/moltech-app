import { useEffect, useState } from 'react';

import { FALLBACK_LOCATION } from '@/data/stations';

// Type-only import: erased by TS, does not pull the native module at
// runtime. The runtime require below is wrapped in try/catch so the app
// degrades gracefully when expo-location isn't compiled into the build.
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
 * Lazy-loads expo-location to avoid crashing if the native module isn't
 * compiled into the current build (e.g., a Development Build made before
 * expo-location was added to the project). When this happens, returns
 * fallback location (Bogotá downtown).
 *
 * Once a new EAS build includes expo-location compiled, real GPS works
 * automatically without code changes.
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
