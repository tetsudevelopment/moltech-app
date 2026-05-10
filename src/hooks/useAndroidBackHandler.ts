import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler } from 'react-native';

/**
 * Routes the Android hardware back button to a screen-specific
 * handler while that screen is focused, and unsubscribes when the
 * screen blurs or unmounts.
 *
 * Why this exists: the Tabs navigator in `(tabs)/_layout.tsx` declares
 * sub-screens (rental-history, rental-detail, editar-perfil, etc.) as
 * siblings of the visible tabs with `href: null`. There is no Stack
 * wrapping them, so the default GO_BACK action triggered by the
 * hardware back button has nothing to pop and surfaces an error
 * ("'GO_BACK' was not handled by any navigator"). Each sub-screen
 * provides its own handler that pushes to a known parent and consumes
 * the event with `return true`.
 *
 * Cleanup is mandatory; without it a stray timer-style listener
 * survives between mounts.
 *
 * @param handler Function called when the user presses hardware back
 *   while this screen is focused. The handler should perform the
 *   navigation; the listener returns `true` so the OS does not also
 *   try to back-out of the app.
 */
export function useAndroidBackHandler(handler: () => void): void {
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        handler();
        return true;
      });
      return () => {
        subscription.remove();
      };
    }, [handler]),
  );
}
