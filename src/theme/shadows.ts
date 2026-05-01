/**
 * MOLTECH — Shadow / elevation tokens
 *
 * Cross-platform: iOS usa shadowColor/Offset/Opacity/Radius, Android usa elevation.
 * Ver DESIGN_SYSTEM.md sección 6.
 */

import { Platform, type ViewStyle } from 'react-native';

type ShadowStyle = Pick<
  ViewStyle,
  'shadowColor' | 'shadowOffset' | 'shadowOpacity' | 'shadowRadius' | 'elevation'
>;

const createShadow = (
  iosOpacity: number,
  iosRadius: number,
  iosOffsetY: number,
  androidElevation: number,
): ShadowStyle =>
  Platform.select<ShadowStyle>({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: iosOffsetY },
      shadowOpacity: iosOpacity,
      shadowRadius: iosRadius,
    },
    android: {
      elevation: androidElevation,
    },
    default: {},
  }) as ShadowStyle;

export const shadows = {
  none: {} as ShadowStyle,
  sm: createShadow(0.05, 2, 1, 1),
  md: createShadow(0.08, 4, 2, 3),
  lg: createShadow(0.10, 8, 4, 6),
  xl: createShadow(0.12, 16, 8, 10),
  '2xl': createShadow(0.15, 24, 16, 16),
} as const;

export type Shadows = typeof shadows;
export type ShadowKey = keyof typeof shadows;
