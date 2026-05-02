import { useColorScheme } from 'react-native';

import { useUIStore } from '@/stores/ui.store';
import { darkTheme, lightTheme, type Theme } from '@/theme';

/**
 * Returns the active theme (light or dark) based on:
 * 1. The user's stored preference (light, dark, or 'system')
 * 2. If 'system', the OS color scheme
 *
 * The theme is reactive: changes when either the user toggles preference
 * or the OS changes appearance (e.g., night mode auto-switch).
 *
 * Always use this hook in components instead of importing theme directly,
 * so dark mode works without code changes.
 *
 * @example
 * const theme = useTheme();
 * <View style={{ backgroundColor: theme.colors.bg.surface }} />
 */
export function useTheme(): Theme {
  const themePreference = useUIStore((state) => state.themePreference);
  const systemColorScheme = useColorScheme();

  if (themePreference === 'dark') {
    return darkTheme;
  }
  if (themePreference === 'light') {
    return lightTheme;
  }
  // 'system' — follow the OS
  return systemColorScheme === 'dark' ? darkTheme : lightTheme;
}
