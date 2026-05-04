import { useState } from 'react';

import { FALLBACK_LOCATION } from '@/data/stations';

interface UserLocation {
  latitude: number;
  longitude: number;
  isFallback: boolean;
  permissionStatus: 'granted' | 'denied' | 'undetermined' | 'loading' | 'unavailable';
}

const FALLBACK_STATE: UserLocation = {
  ...FALLBACK_LOCATION,
  isFallback: true,
  permissionStatus: 'unavailable',
};

/**
 * Get user's current location.
 *
 * TEMPORARY: returns hardcoded fallback (Bogotá downtown) without
 * requesting GPS permissions. This is intentional because expo-location
 * is added to the project's package.json but NOT compiled into the
 * Development Build APK currently installed on the device. Attempting
 * to require/use the library at runtime crashes the screen.
 *
 * To restore real GPS:
 * 1. Run a new EAS build that includes expo-location compiled.
 * 2. Install the new APK on the device.
 * 3. Re-introduce the lazy require + try/catch logic in this hook (see
 *    git history of this file at commit 5657f09 for the prior version).
 *
 * Until then, the map is centered on Bogotá downtown for all users.
 */
export function useUserLocation(): UserLocation {
  const [location] = useState<UserLocation>(FALLBACK_STATE);
  return location;
}
