import { lightTheme, type Theme } from '@/theme';

/**
 * Returns the active theme.
 *
 * TEMPORARY: dark mode is disabled app-wide until the dark variants are
 * designed and validated. This hook always returns lightTheme so every
 * screen and component sees a single consistent theme. The original
 * preference + OS-color-scheme logic is preserved in git history and
 * will be restored when dark mode is ready.
 *
 * To re-enable dark mode:
 * 1. Restore the original implementation reading useUIStore +
 *    useColorScheme (see git log for this file).
 * 2. Verify each screen renders correctly in both modes.
 * 3. Remove this comment.
 *
 * @example
 * const theme = useTheme();
 * <View style={{ backgroundColor: theme.colors.bg.surface }} />
 */
export function useTheme(): Theme {
  return lightTheme;
}
