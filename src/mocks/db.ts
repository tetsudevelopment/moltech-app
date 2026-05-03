import { factory, nullable, primaryKey } from '@mswjs/data';
import * as Crypto from 'expo-crypto';

/**
 * In-memory mock database powered by @mswjs/data.
 *
 * Used by handlers to persist mock state across requests within a single
 * app session. Resets when the app reloads.
 *
 * Currently models the 'usuarios' table (subset for v1 — see
 * database/moltech_dbdiagram.dbml).
 */

const factoryInstance = factory({
  user: {
    id: primaryKey(() => Crypto.randomUUID()),
    nombres: String,
    apellidos: String,
    email: nullable(String),
    telefono: nullable(String),
    passwordHash: String, // mock: stored as plaintext for assertion convenience
    emailVerificado: Boolean,
    telefonoVerificado: Boolean,
    estado: String, // 'activo' | 'suspendido' | 'inactivo'
    authProvider: String, // 'email' | 'google' | 'facebook' | 'apple'
    fechaRegistro: String, // ISO 8601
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
