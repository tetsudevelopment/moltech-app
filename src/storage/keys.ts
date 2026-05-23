/**
 * Storage keys used across the project.
 *
 * Convention:
 * - SECURE_STORE_KEYS for SecureStore (sensitive: tokens, deviceId)
 * - MMKV_KEYS for MMKV (preferences, cache, non-PCI data)
 *
 * Centralized here to avoid stringly-typed keys scattered around the codebase.
 */

export const SECURE_STORE_KEYS = {
  ACCESS_TOKEN: 'moltech.auth.access_token',
  REFRESH_TOKEN: 'moltech.auth.refresh_token',
  USER: 'moltech.auth.user',
  DEVICE_ID: 'moltech.device.id',
  BIOMETRIC_ENABLED: 'moltech.biometric.enabled',
} as const;

export type SecureStoreKey = (typeof SECURE_STORE_KEYS)[keyof typeof SECURE_STORE_KEYS];
