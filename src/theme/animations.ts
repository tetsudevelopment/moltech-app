/**
 * MOLTECH — Animation tokens
 *
 * Ver DESIGN_SYSTEM.md sección 9.
 */

import { Easing as RNEasing } from 'react-native';

export const duration = {
  instant: 0,
  fast: 150,
  normal: 250, // Default
  slow: 400,
  slower: 600,
} as const;

export const easing = {
  standard: RNEasing.bezier(0.2, 0, 0, 1), // Default (Material standard)
  decelerate: RNEasing.bezier(0, 0, 0.2, 1), // Entrances
  accelerate: RNEasing.bezier(0.4, 0, 1, 1), // Exits
  linear: RNEasing.linear,
} as const;

// Spring configs para react-native-reanimated
export const spring = {
  default: {
    damping: 18,
    stiffness: 200,
  },
  bouncy: {
    damping: 12,
    stiffness: 180,
  },
  gentle: {
    damping: 22,
    stiffness: 150,
  },
} as const;

export type Duration = typeof duration;
export type Easing = typeof easing;
export type Spring = typeof spring;
