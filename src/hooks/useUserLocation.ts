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

const LAST_KNOWN_MAX_AGE_MS = 5 * 60 * 1000; // accept up to 5 minutes old
const LAST_KNOWN_REQUIRED_ACCURACY_M = 1000; // up to 1 km off is fine for initial render

/**
 * Get user's current location using the "fast then accurate" pattern:
 * Phase 1 (instant): getLastKnownPositionAsync returns the device's
 *   cached last location. Renders the user pin immediately if available.
 * Phase 2 (background): getCurrentPositionAsync with Lowest accuracy
 *   refines the position within 1-3 seconds.
 *
 * Fallback paths:
 * - Native module unavailable → fallback (Bogotá), status 'unavailable'.
 * - Permission denied → fallback (Bogotá), status 'denied'.
 * - Both location queries fail → fallback, status 'denied'.
 * - Phase 1 succeeds but Phase 2 fails → keep Phase 1 result, status 'granted'.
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
        // Check current permission first (instant, no native dialog).
        // Only call request when we actually need to prompt — some Android
        // builds hang on requestForegroundPermissionsAsync when permission
        // is already granted, blocking the rest of the hook indefinitely.
        let permission = await Location.getForegroundPermissionsAsync();

        if (cancelled) return;

        if (!permission.granted && permission.canAskAgain) {
          permission = await Location.requestForegroundPermissionsAsync();
          if (cancelled) return;
        }

        if (!permission.granted) {
          setLocation({
            ...FALLBACK_LOCATION,
            isFallback: true,
            permissionStatus: 'denied',
          });
          return;
        }

        // Phase 1: get last known position (instant, from cache).
        try {
          const lastKnown = await Location.getLastKnownPositionAsync({
            maxAge: LAST_KNOWN_MAX_AGE_MS,
            requiredAccuracy: LAST_KNOWN_REQUIRED_ACCURACY_M,
          });

          if (cancelled) return;

          if (lastKnown !== null) {
            setLocation({
              latitude: lastKnown.coords.latitude,
              longitude: lastKnown.coords.longitude,
              isFallback: false,
              permissionStatus: 'granted',
            });
          }
        } catch {
          // ignore — Phase 2 will handle it
        }

        if (cancelled) return;

        // Phase 2: refine with current position (1-3s, low accuracy is enough).
        try {
          const current = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Lowest,
          });

          if (cancelled) return;

          setLocation({
            latitude: current.coords.latitude,
            longitude: current.coords.longitude,
            isFallback: false,
            permissionStatus: 'granted',
          });
        } catch (error) {
          if (cancelled) return;
          // If Phase 1 succeeded, keep that location. If Phase 1 also failed,
          // fall back to Bogotá. Detect via functional setState so we read
          // the freshest value (no stale closure).
          setLocation((prev) => {
            if (!prev.isFallback) {
              return prev;
            }
            console.warn('useUserLocation: both phases failed', error);
            return {
              ...FALLBACK_LOCATION,
              isFallback: true,
              permissionStatus: 'denied',
            };
          });
        }
      } catch (error) {
        if (cancelled) return;
        console.warn('useUserLocation: unexpected error', error);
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
