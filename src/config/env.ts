import Constants from 'expo-constants';

/**
 * Type-safe access to environment variables.
 *
 * All values come from .env via Expo's EXPO_PUBLIC_* convention.
 * See docs/SECURITY.md sec 20 for variable naming rules.
 *
 * Always provide sensible fallbacks for local development.
 * NEVER read process.env directly from feature code — use this module.
 */

const DEFAULT_API_BASE_URL = 'http://localhost:3000/api/v1';

function getEnv(key: string, fallback: string): string {
  const value = process.env[key];
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  return fallback;
}

export const env = {
  apiBaseUrl: getEnv('EXPO_PUBLIC_API_BASE_URL', DEFAULT_API_BASE_URL),
  sentryDsn: getEnv('EXPO_PUBLIC_SENTRY_DSN', ''),
  environment: getEnv('EXPO_PUBLIC_ENV', 'development'),
  appVersion: Constants.expoConfig?.version ?? '0.0.0',
} as const;

export type Env = typeof env;
