import { useCallback, useEffect, useRef, useState } from 'react';

import { FALLBACK_LOCATION } from '@/data/stations';
import { usePermissionRefresh } from '@/hooks/usePermissionRefresh';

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
 * Re-validation: refreshes on screen focus and when the app returns from
 * background, so that toggling location permission in the OS Settings
 * propagates back without requiring a cold start. Only re-asks the
 * native dialog the first time (when status is 'undetermined'); on
 * subsequent runs it only re-reads via getForegroundPermissionsAsync.
 *
 * Fallback paths:
 * - Native module unavailable → fallback (Bogotá), status 'unavailable'.
 * - Permission denied → fallback (Bogotá), status 'denied'.
 * - Both location queries fail → fallback, status 'denied'.
 * - Phase 1 succeeds but Phase 2 fails → keep Phase 1 result, status 'granted'.
 */
export function useUserLocation(): UserLocation {
  const [location, setLocation] = useState<UserLocation>(INITIAL_STATE);
  // Tracks whether we already issued the native permission prompt this
  // session. Prevents the focus/background revalidation loop from
  // re-prompting every time the user comes back to the screen.
  const hasPromptedRef = useRef(false);
  // The active refresh's cancellation flag. Each new refresh swaps it,
  // and prior in-flight refreshes check `cancelledRef.current` so their
  // setStates are skipped — same semantics as the original mount-only
  // useEffect, generalized to N concurrent refreshes.
  const cancelledRef = useRef<{ value: boolean } | null>(null);

  const refresh = useCallback(async () => {
    if (cancelledRef.current) {
      cancelledRef.current.value = true;
    }
    const token = { value: false };
    cancelledRef.current = token;

    let Location: typeof ExpoLocationType | null = null;
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      Location = require('expo-location') as typeof ExpoLocationType;
    } catch {
      if (token.value) return;
      setLocation({
        ...FALLBACK_LOCATION,
        isFallback: true,
        permissionStatus: 'unavailable',
      });
      return;
    }

    try {
      let permission = await Location.getForegroundPermissionsAsync();
      if (token.value) return;

      if (!permission.granted && permission.canAskAgain && !hasPromptedRef.current) {
        hasPromptedRef.current = true;
        permission = await Location.requestForegroundPermissionsAsync();
        if (token.value) return;
      }

      if (!permission.granted) {
        setLocation({
          ...FALLBACK_LOCATION,
          isFallback: true,
          permissionStatus: 'denied',
        });
        return;
      }

      try {
        const lastKnown = await Location.getLastKnownPositionAsync({
          maxAge: LAST_KNOWN_MAX_AGE_MS,
          requiredAccuracy: LAST_KNOWN_REQUIRED_ACCURACY_M,
        });
        if (token.value) return;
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

      if (token.value) return;

      try {
        const current = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Lowest,
        });
        if (token.value) return;
        setLocation({
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
          isFallback: false,
          permissionStatus: 'granted',
        });
      } catch (error) {
        if (token.value) return;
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
      if (token.value) return;
      console.warn('useUserLocation: unexpected error', error);
      setLocation({
        ...FALLBACK_LOCATION,
        isFallback: true,
        permissionStatus: 'denied',
      });
    }
  }, []);

  // Initial mount + invalidation on unmount of the last in-flight refresh.
  useEffect(() => {
    void refresh();
    return () => {
      if (cancelledRef.current) {
        cancelledRef.current.value = true;
      }
    };
  }, [refresh]);

  // Re-read on screen focus and when the app returns to active. This
  // does NOT re-prompt (hasPromptedRef gates the request call) so the
  // user is not pestered when bouncing around the app.
  usePermissionRefresh(refresh);

  return location;
}
