/**
 * MOLTECH — Color tokens
 *
 * Paleta fundacional + tokens semánticos para light y dark mode.
 * Ver DESIGN_SYSTEM.md sección 2 para detalles de uso.
 *
 * Regla: Componentes usan SEMANTIC tokens (semantic.light o semantic.dark).
 * Solo el theme provider mapea fundamental → semantic según el modo activo.
 */

// ============================================================================
// FOUNDATIONAL COLORS (no usar directo en componentes)
// ============================================================================

export const palette = {
  primary: {
    50: '#FFF1F2',
    100: '#FFE0E2',
    200: '#FFB8BD',
    300: '#FF8B93',
    400: '#F5404D',
    500: '#E30613', // Brand official
    600: '#C5050F',
    700: '#A1040C',
    800: '#7A0309',
    900: '#520206',
    950: '#2D0103',
  },

  secondary: {
    50: '#FAFAFA',
    100: '#F0F0F0',
    200: '#D9D9D9',
    300: '#B8B8B8',
    400: '#8C8C8C',
    500: '#666666',
    600: '#404040',
    700: '#262626',
    800: '#1A1A1A',
    900: '#0D0D0D',
    1000: '#000000', // Black absolute (official)
  },

  neutral: {
    0: '#FFFFFF',
    50: '#FAFAFA',
    100: '#F5F5F5', // Background base (official)
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },

  status: {
    success: '#00C853',
    successTint: '#E8F5E9',
    successDark: '#00A148',
    warning: '#FFA726',
    warningTint: '#FFF3E0',
    error: '#E30613', // Same as primary by design
    errorTint: '#FFEBEE',
    info: '#2196F3',
    infoTint: '#E3F2FD',
  },

  social: {
    google: {
      bg: '#FFFFFF',
      text: '#1F1F1F',
      border: '#E0E0E0',
    },
    facebook: {
      bg: '#1877F2',
      text: '#FFFFFF',
    },
    whatsapp: {
      bg: '#25D366',
      text: '#FFFFFF',
    },
  },
} as const;

// ============================================================================
// SEMANTIC TOKENS (usar estos en componentes)
// ============================================================================

export const semanticLight = {
  bg: {
    canvas: palette.neutral[100],
    surface: palette.neutral[0],
    surfaceAlt: palette.neutral[100],
    elevated: palette.neutral[0],
    inverted: palette.secondary[1000],
    brand: palette.primary[500],
    brandTint: palette.primary[50],
    overlay: 'rgba(0, 0, 0, 0.5)',
  },
  text: {
    primary: palette.secondary[1000],
    secondary: palette.neutral[600],
    muted: palette.secondary[500],
    inverse: palette.neutral[0],
    brand: palette.primary[500],
    success: palette.status.successDark,
    error: palette.status.error,
    warning: palette.status.warning,
    disabled: palette.neutral[400],
  },
  border: {
    default: palette.neutral[200],
    strong: palette.neutral[300],
    brand: palette.primary[500],
    success: palette.status.success,
    error: palette.status.error,
  },
  icon: {
    default: palette.neutral[600],
    brand: palette.primary[500],
    inverse: palette.neutral[0],
    muted: palette.neutral[400],
    success: palette.status.successDark,
    error: palette.status.error,
  },
  status: palette.status,
  social: palette.social,
} as const;

export const semanticDark = {
  bg: {
    canvas: palette.secondary[900],
    surface: palette.secondary[800],
    surfaceAlt: palette.secondary[700],
    elevated: palette.secondary[800],
    inverted: palette.neutral[0],
    brand: palette.primary[500],
    brandTint: palette.primary[950],
    overlay: 'rgba(0, 0, 0, 0.7)',
  },
  text: {
    primary: palette.neutral[0],
    secondary: palette.neutral[400],
    muted: palette.neutral[500],
    inverse: palette.secondary[1000],
    brand: palette.primary[400],
    success: palette.status.success,
    error: palette.primary[400],
    warning: palette.status.warning,
    disabled: palette.neutral[600],
  },
  border: {
    default: palette.secondary[700],
    strong: palette.secondary[600],
    brand: palette.primary[500],
    success: palette.status.success,
    error: palette.status.error,
  },
  icon: {
    default: palette.neutral[400],
    brand: palette.primary[400],
    inverse: palette.secondary[1000],
    muted: palette.neutral[600],
    success: palette.status.success,
    error: palette.primary[400],
  },
  status: palette.status,
  social: palette.social,
} as const;

// ============================================================================
// TYPES
// ============================================================================

export type Palette = typeof palette;
export type SemanticColors = typeof semanticLight;
export type ColorMode = 'light' | 'dark';
