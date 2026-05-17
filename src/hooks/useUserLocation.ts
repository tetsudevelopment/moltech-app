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
// Stream cadence. timeInterval is the minimum gap between callbacks;
// distanceInterval is the minimum movement that triggers an update.
// 5s / 10m balances real-time feel against battery on a walking user.
const WATCH_TIME_INTERVAL_MS = 5000;
const WATCH_DISTANCE_INTERVAL_M = 10;
// Phase 2 (initial fix) timeout. If the device hasn't produced a single
// coordinate after this long, fall back so the UI never sits indefinitely
// on the loading state. The watcher keeps trying in the background and
// will replace the fallback once a real fix arrives.
const INITIAL_FIX_TIMEOUT_MS = 8000;

/**
 * Real-time user location with a "fast then accurate" warm-up:
 * Phase 1 (instant): `getLastKnownPositionAsync` returns the device's
 *   cached last location — renders the user pin immediately if available.
 * Phase 2 (continuous): `watchPositionAsync` streams updates with
 *   Balanced accuracy. Balanced is reliable on a cold-started process
 *   (Lowest can fail because the cell/wifi provider is not warmed up
 *   yet — observed after logout + kill + reopen).
 *
 * Why a watcher and not one-shot `getCurrentPositionAsync`: the previous
 * one-shot pattern only refreshed on screen focus / app foreground, so
 * a user who stayed on the map without backgrounding the app would see
 * their pin freeze even while walking. The watcher pushes new positions
 * as the device moves, keeping the map honest.
 *
 * Lifecycle:
 * - Mount → check permission → start Phase 1 + watcher.
 * - Unmount → remove the watcher subscription.
 * - Focus / app returning to active → re-check permission only (does NOT
 *   tear down a healthy watcher). If the permission status changed (user
 *   toggled it in OS Settings while away) the watcher is restarted.
 * - Re-prompts the native dialog at most once per session
 *   (`hasPromptedRef`).
 *
 * Fallback paths:
 * - Native module unavailable → fallback (Bogotá), status 'unavailable'.
 * - Permission denied → fallback (Bogotá), status 'denied'.
 * - Watcher fails to start → fallback coords, status 'granted'
 *   (permission was verified; only the lookup failed).
 * - Initial fix timeout with no last-known available → fallback coords,
 *   status 'granted'. The watcher stays subscribed and will upgrade the
 *   state to real coords once a fix arrives.
 */
export function useUserLocation(): UserLocation {
  const [location, setLocation] = useState<UserLocation>(INITIAL_STATE);
  // Tracks whether we already issued the native permission prompt this
  // session. Prevents the focus/background revalidation loop from
  // re-prompting every time the user comes back to the screen.
  const hasPromptedRef = useRef(false);
  // The active watcher subscription. Held on a ref (not state) so a
  // cleanup can synchronously remove it without a re-render.
  const watchSubscriptionRef = useRef<ExpoLocationType.LocationSubscription | null>(null);
  // Monotonic id for the current startup attempt. Each call to `start`
  // increments it; async continuations check the id against their own
  // captured copy and abort if a newer attempt has superseded them.
  const attemptIdRef = useRef(0);

  const stopWatcher = useCallback(() => {
    if (watchSubscriptionRef.current !== null) {
      watchSubscriptionRef.current.remove();
      watchSubscriptionRef.current = null;
    }
  }, []);

  const start = useCallback(async () => {
    const attemptId = ++attemptIdRef.current;
    // Any in-flight watcher belongs to a prior attempt — drop it before
    // racing to set up a new one.
    stopWatcher();

    let Location: typeof ExpoLocationType | null = null;
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      Location = require('expo-location') as typeof ExpoLocationType;
    } catch {
      if (attemptId !== attemptIdRef.current) return;
      setLocation({
        ...FALLBACK_LOCATION,
        isFallback: true,
        permissionStatus: 'unavailable',
      });
      return;
    }

    try {
      let permission = await Location.getForegroundPermissionsAsync();
      if (attemptId !== attemptIdRef.current) return;

      if (!permission.granted && permission.canAskAgain && !hasPromptedRef.current) {
        hasPromptedRef.current = true;
        permission = await Location.requestForegroundPermissionsAsync();
        if (attemptId !== attemptIdRef.current) return;
      }

      if (!permission.granted) {
        setLocation({
          ...FALLBACK_LOCATION,
          isFallback: true,
          permissionStatus: 'denied',
        });
        return;
      }

      // Phase 1: instant render with last-known coords (if cached).
      try {
        const lastKnown = await Location.getLastKnownPositionAsync({
          maxAge: LAST_KNOWN_MAX_AGE_MS,
          requiredAccuracy: LAST_KNOWN_REQUIRED_ACCURACY_M,
        });
        if (attemptId !== attemptIdRef.current) return;
        if (lastKnown !== null) {
          setLocation({
            latitude: lastKnown.coords.latitude,
            longitude: lastKnown.coords.longitude,
            isFallback: false,
            permissionStatus: 'granted',
          });
        }
      } catch {
        // ignore — Phase 2 will deliver the first fix.
      }

      if (attemptId !== attemptIdRef.current) return;

      // Phase 2: continuous watcher. Each callback overwrites state with
      // the latest coords. The `attemptId` guard in the callback ignores
      // late deliveries from a watcher that should have been removed.
      let firstFixReceived = false;
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: WATCH_TIME_INTERVAL_MS,
          distanceInterval: WATCH_DISTANCE_INTERVAL_M,
        },
        (position) => {
          if (attemptId !== attemptIdRef.current) return;
          firstFixReceived = true;
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            isFallback: false,
            permissionStatus: 'granted',
          });
        },
      );

      if (attemptId !== attemptIdRef.current) {
        // A newer attempt took over while we awaited the subscription —
        // drop this one to avoid leaking a watcher.
        subscription.remove();
        return;
      }
      watchSubscriptionRef.current = subscription;

      // Initial-fix timeout: if no callback has fired by now and we
      // haven't already shown a Phase 1 coord, drop to fallback so the
      // UI doesn't sit on 'loading'. The watcher keeps running and will
      // upgrade state once the GPS produces a fix.
      setTimeout(() => {
        if (attemptId !== attemptIdRef.current) return;
        if (firstFixReceived) return;
        setLocation((prev) => {
          if (!prev.isFallback) return prev;
          return {
            ...FALLBACK_LOCATION,
            isFallback: true,
            permissionStatus: 'granted',
          };
        });
      }, INITIAL_FIX_TIMEOUT_MS);
    } catch (error) {
      if (attemptId !== attemptIdRef.current) return;
      // Permission was verified above, so this is a watcher start error
      // (e.g. native provider transient failure). Keep permissionStatus
      // 'granted' so the UI knows the issue is positional, not consent.
      console.warn('useUserLocation: watcher failed to start', error);
      setLocation((prev) => {
        if (!prev.isFallback) return prev;
        return {
          ...FALLBACK_LOCATION,
          isFallback: true,
          permissionStatus: 'granted',
        };
      });
    }
  }, [stopWatcher]);

  // Mount + unmount lifecycle. On unmount we both bump the attempt id
  // (so any awaited continuation aborts) and remove the live watcher.
  useEffect(() => {
    void start();
    return () => {
      attemptIdRef.current += 1;
      stopWatcher();
    };
  }, [start, stopWatcher]);

  // Re-check on screen focus / app returning to active. This catches the
  // case where the user toggled the permission in OS Settings: `start`
  // tears down the existing watcher and rebuilds it under the new state.
  usePermissionRefresh(start);

  return location;
}
