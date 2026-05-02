/**
 * MOLTECH — Theme entry point
 *
 * Combina todos los tokens en un objeto theme único.
 * Importar siempre desde aquí: `import { theme } from '@/theme';`
 *
 * Para obtener el theme reactivo según light/dark, usar el hook useTheme()
 * desde @/hooks/ui/useTheme.
 */

import { duration, easing, spring } from './animations';
import { palette, semanticDark, semanticLight, type ColorMode } from './colors';
import { iconSize, iconStroke } from './icons';
import { radii } from './radii';
import { shadows } from './shadows';
import { spacing, spacingAlias } from './spacing';
import { fontFamily, fontWeight, typography, typographyVariants } from './typography';

// ============================================================================
// THEME — Light
// ============================================================================

export const lightTheme = {
  mode: 'light' as ColorMode,
  palette,
  colors: semanticLight,
  spacing,
  spacingAlias,
  radii,
  shadows,
  typography,
  typographyVariants,
  fontFamily,
  fontWeight,
  duration,
  easing,
  spring,
  iconSize,
  iconStroke,
} as const;

// ============================================================================
// THEME — Dark
// ============================================================================

export const darkTheme = {
  ...lightTheme,
  mode: 'dark' as ColorMode,
  colors: semanticDark,
} as const;

// ============================================================================
// DEFAULT THEME (use via useTheme hook in components)
// ============================================================================

export const theme = lightTheme;

// ============================================================================
// TYPES
// ============================================================================

export type Theme = typeof lightTheme | typeof darkTheme;

// Re-exports para conveniencia
export {
  palette,
  semanticLight,
  semanticDark,
  spacing,
  spacingAlias,
  radii,
  shadows,
  typography,
  typographyVariants,
  fontFamily,
  fontWeight,
  duration,
  easing,
  spring,
  iconSize,
  iconStroke,
};

export type { ColorMode };
