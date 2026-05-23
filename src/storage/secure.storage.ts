import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

import { SECURE_STORE_KEYS } from '@/storage/keys';
import { UserSchema, type User } from '@/validators/auth.schema';

/**
 * Secure storage wrapper for sensitive data: tokens and deviceId.
 *
 * Reference: docs/SECURITY.md sec 3.1 (storage by data type), sec 4.2/4.3
 * (token rotation). Uses keychainAccessible: AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY
 * (best practice for apps that refresh tokens silently after device boot).
 *
 * Tokens are read by the API interceptor; never expose them to feature code.
 */

const SECURE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export const secureStorage = {
  async getTokens(): Promise<TokenPair | null> {
    const [accessToken, refreshToken] = await Promise.all([
      SecureStore.getItemAsync(SECURE_STORE_KEYS.ACCESS_TOKEN, SECURE_OPTIONS),
      SecureStore.getItemAsync(SECURE_STORE_KEYS.REFRESH_TOKEN, SECURE_OPTIONS),
    ]);
    if (accessToken === null || refreshToken === null) {
      return null;
    }
    return { accessToken, refreshToken };
  },

  async setTokens(tokens: TokenPair): Promise<void> {
    await Promise.all([
      SecureStore.setItemAsync(SECURE_STORE_KEYS.ACCESS_TOKEN, tokens.accessToken, SECURE_OPTIONS),
      SecureStore.setItemAsync(
        SECURE_STORE_KEYS.REFRESH_TOKEN,
        tokens.refreshToken,
        SECURE_OPTIONS,
      ),
    ]);
  },

  async clearTokens(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(SECURE_STORE_KEYS.ACCESS_TOKEN, SECURE_OPTIONS),
      SecureStore.deleteItemAsync(SECURE_STORE_KEYS.REFRESH_TOKEN, SECURE_OPTIONS),
    ]);
  },

  async getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync(SECURE_STORE_KEYS.ACCESS_TOKEN, SECURE_OPTIONS);
  },

  async setUser(user: User): Promise<void> {
    await SecureStore.setItemAsync(SECURE_STORE_KEYS.USER, JSON.stringify(user), SECURE_OPTIONS);
  },

  async getUser(): Promise<User | null> {
    const raw = await SecureStore.getItemAsync(SECURE_STORE_KEYS.USER, SECURE_OPTIONS);
    if (raw === null) return null;
    const parsed = UserSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      await SecureStore.deleteItemAsync(SECURE_STORE_KEYS.USER, SECURE_OPTIONS);
      return null;
    }
    return parsed.data;
  },

  async clearUser(): Promise<void> {
    await SecureStore.deleteItemAsync(SECURE_STORE_KEYS.USER, SECURE_OPTIONS);
  },

  /**
   * Returns a stable per-installation device ID (UUID v4).
   * Generated lazily on first call and persisted in SecureStore.
   *
   * On iOS, this survives app reinstall (Keychain persists by default).
   * On Android, it's regenerated on reinstall (acceptable behavior).
   */
  async getOrCreateDeviceId(): Promise<string> {
    const existing = await SecureStore.getItemAsync(SECURE_STORE_KEYS.DEVICE_ID, SECURE_OPTIONS);
    if (existing !== null) {
      return existing;
    }
    const newId = Crypto.randomUUID();
    await SecureStore.setItemAsync(SECURE_STORE_KEYS.DEVICE_ID, newId, SECURE_OPTIONS);
    return newId;
  },
};
