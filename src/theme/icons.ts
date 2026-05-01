/**
 * MOLTECH — Icon size tokens
 *
 * Para uso con lucide-react-native u otros íconos.
 * Ver DESIGN_SYSTEM.md sección 7.
 */

export const iconSize = {
  xs: 12,
  sm: 16,
  md: 20, // Default
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
} as const;

export const iconStroke = {
  default: 2,
  thin: 1.5, // For sizes >= 48
} as const;

export type IconSize = typeof iconSize;
export type IconSizeKey = keyof typeof iconSize;
