import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';

interface UseAppFontsReturn {
  fontsLoaded: boolean;
  fontError: Error | null;
}

/**
 * Loads the MOLTECH official typography (Inter) at app startup.
 * Must be called from the root layout. Until fontsLoaded is true,
 * the splash screen should remain visible.
 *
 * Weights mapped:
 * - 400 Regular  -> typography.body, typography.label.md
 * - 500 Medium   -> typography.label.md (medium variants)
 * - 600 SemiBold -> typography.heading.md/sm, label emphasis
 * - 700 Bold     -> typography.display.*, typography.heading.lg
 */
export function useAppFonts(): UseAppFontsReturn {
  const [fontsLoaded, fontError] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-Medium': Inter_500Medium,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,
  });

  return {
    fontsLoaded,
    fontError: fontError ?? null,
  };
}
