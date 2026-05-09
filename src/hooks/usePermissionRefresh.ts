import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';

import type { AppStateStatus } from 'react-native';

/**
 * Re-runs the given refresh callback when:
 *   - The screen regains focus (tab switch, navigation back).
 *   - The app returns from background to active (typical when the user
 *     comes back from the OS Settings screen after toggling a permission).
 *
 * The hook is permission-agnostic. The caller passes a function that
 * READS the current permission state — it must NOT request the permission
 * (i.e. must not show the native modal). For expo-camera use the third
 * element returned by `useCameraPermissions()` (the get function), and
 * for expo-location use `getForegroundPermissionsAsync`.
 *
 * @param refresh A stable callback that re-reads the permission state.
 *   The caller is responsible for memoization (useCallback with the
 *   correct deps); otherwise the AppState listener re-subscribes on
 *   every render. Return value is ignored — callers can pass functions
 *   that resolve to any payload (e.g. expo-camera's `getPermission`
 *   returns the PermissionResponse).
 */
export function usePermissionRefresh(refresh: () => unknown): void {
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        void refresh();
      }
    });
    return () => {
      subscription.remove();
    };
  }, [refresh]);
}
