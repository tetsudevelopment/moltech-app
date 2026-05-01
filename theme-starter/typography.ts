/**
 * MOLTECH — Typography tokens
 *
 * Sistema basado en Inter. Ver DESIGN_SYSTEM.md sección 3.
 *
 * Inter pesos requeridos en assets/fonts:
 * - Inter-Regular (400)
 * - Inter-Medium (500)
 * - Inter-SemiBold (600)
 * - Inter-Bold (700)
 *
 * Cargados en app/_layout.tsx con expo-font.
 */

import { Platform } from 'react-native';

// ============================================================================
// FONT FAMILIES
// ============================================================================

export const fontFamily = {
  regular: Platform.select({
    ios: 'Inter-Regular',
    android: 'Inter-Regular',
    default: 'Inter-Regular',
  }),
  medium: Platform.select({
    ios: 'Inter-Medium',
    android: 'Inter-Medium',
    default: 'Inter-Medium',
  }),
  semibold: Platform.select({
    ios: 'Inter-SemiBold',
    android: 'Inter-SemiBold',
    default: 'Inter-SemiBold',
  }),
  bold: Platform.select({
    ios: 'Inter-Bold',
    android: 'Inter-Bold',
    default: 'Inter-Bold',
  }),
} as const;

// ============================================================================
// FONT WEIGHTS (numeric — RN best practice)
// ============================================================================

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

// ============================================================================
// TYPE SCALE
// ============================================================================

export const typography = {
  display: {
    lg: {
      fontFamily: fontFamily.bold,
      fontSize: 36,
      lineHeight: 44,
      letterSpacing: -0.5,
    },
    md: {
      fontFamily: fontFamily.bold,
      fontSize: 32,
      lineHeight: 40,
      letterSpacing: -0.5,
    },
    sm: {
      fontFamily: fontFamily.bold,
      fontSize: 28,
      lineHeight: 36,
      letterSpacing: -0.25,
    },
  },
  heading: {
    lg: {
      fontFamily: fontFamily.bold,
      fontSize: 24,
      lineHeight: 32,
      letterSpacing: -0.25,
    },
    md: {
      fontFamily: fontFamily.semibold,
      fontSize: 20,
      lineHeight: 28,
      letterSpacing: 0,
    },
    sm: {
      fontFamily: fontFamily.semibold,
      fontSize: 18,
      lineHeight: 26,
      letterSpacing: 0,
    },
  },
  body: {
    lg: {
      fontFamily: fontFamily.regular,
      fontSize: 16,
      lineHeight: 24,
      letterSpacing: 0,
    },
    md: {
      fontFamily: fontFamily.regular,
      fontSize: 14,
      lineHeight: 22,
      letterSpacing: 0,
    },
    sm: {
      fontFamily: fontFamily.regular,
      fontSize: 13,
      lineHeight: 20,
      letterSpacing: 0,
    },
  },
  label: {
    md: {
      fontFamily: fontFamily.medium,
      fontSize: 12,
      lineHeight: 16,
      letterSpacing: 0.5,
    },
    sm: {
      fontFamily: fontFamily.semibold,
      fontSize: 10,
      lineHeight: 14,
      letterSpacing: 0.8,
    },
  },
} as const;

// ============================================================================
// EMPHASIS VARIANTS (when same size needed in different weight)
// ============================================================================

export const typographyVariants = {
  bodyMdSemibold: {
    ...typography.body.md,
    fontFamily: fontFamily.semibold,
  },
  bodyMdBold: {
    ...typography.body.md,
    fontFamily: fontFamily.bold,
  },
  bodyLgSemibold: {
    ...typography.body.lg,
    fontFamily: fontFamily.semibold,
  },
  labelMdBold: {
    ...typography.label.md,
    fontFamily: fontFamily.bold,
  },
} as const;

// ============================================================================
// TYPES
// ============================================================================

export type Typography = typeof typography;
export type FontFamily = typeof fontFamily;
export type FontWeight = typeof fontWeight;
