/**
 * MOLTECH — Spacing tokens
 *
 * Sistema basado en múltiplos de 4px. Ver DESIGN_SYSTEM.md sección 4.
 *
 * Regla: TODO espaciado en la app debe usar uno de estos tokens.
 * Si necesitas un valor que no está aquí, considera ajustar al token más cercano
 * antes de hardcodear.
 */

export const spacing = {
  0: 0,
  '0_5': 2,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
} as const;

// Aliases comunes para legibilidad
export const spacingAlias = {
  none: spacing[0],
  xs: spacing[1], // 4
  sm: spacing[2], // 8
  md: spacing[4], // 16 — default
  lg: spacing[6], // 24
  xl: spacing[8], // 32
  '2xl': spacing[12], // 48
  '3xl': spacing[16], // 64
} as const;

export type Spacing = typeof spacing;
export type SpacingKey = keyof typeof spacing;
