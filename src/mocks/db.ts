import { factory, nullable, primaryKey } from '@mswjs/data';
import * as Crypto from 'expo-crypto';

/**
 * In-memory mock database powered by @mswjs/data.
 *
 * Used by handlers to persist mock state across requests within a single
 * app session. Resets when the app reloads.
 *
 * Mirrors the back's public user shape (English snake_case on the wire
 * → camelCase here, since handlers respond in camelCase and the request
 * interceptor handles the back-and-forth). See moltech_api UsersController.
 */

const factoryInstance = factory({
  user: {
    id: primaryKey(() => Crypto.randomUUID()),
    firstName: String,
    lastName: String,
    email: nullable(String),
    phone: nullable(String),
    passwordHash: String, // mock: stored as plaintext for assertion convenience
    emailVerified: Boolean,
    phoneVerified: Boolean,
    status: String, // 'active' | 'suspended' | 'inactive' | 'pending_verification'
    authProvider: String, // 'email' | 'google' | 'facebook'
    role: String, // 'user' | 'admin' | 'superadmin'
    createdAt: String, // ISO 8601
  },
});

/**
 * Re-shape the factory output so callers see `db.user` as a concrete model
 * rather than going through the FactoryAPI's generic Dictionary index
 * signature (which interacts poorly with noUncheckedIndexedAccess at the
 * call sites). Re-extracting into a plain object preserves the model's
 * inferred type without needing a cast.
 */
export const db = {
  user: factoryInstance.user,
};
