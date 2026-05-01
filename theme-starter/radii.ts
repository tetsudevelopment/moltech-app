/**
 * MOLTECH — Border radius tokens
 *
 * Ver DESIGN_SYSTEM.md sección 5.
 */

export const radii = {
  none: 0,
  sm: 6, // Selectores compactos (horas)
  md: 8, // Inputs pequeños, badges grandes
  lg: 12, // Default (botones, inputs, cards de tarjeta)
  xl: 16, // Cards principales, modales
  '2xl': 20, // Bottom sheets
  '3xl': 24, // Elementos hero
  full: 999, // Pills, chips, avatares circulares
} as const;

export type Radii = typeof radii;
export type RadiiKey = keyof typeof radii;
