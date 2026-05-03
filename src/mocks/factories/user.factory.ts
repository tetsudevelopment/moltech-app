import { db } from '@/mocks/db';

/**
 * Creates a user record in the mock database with reasonable defaults.
 * Override any field via the partial argument.
 *
 * Returns the public user shape (without passwordHash).
 */

interface CreateUserOverrides {
  nombres?: string;
  apellidos?: string;
  email?: string | null;
  telefono?: string | null;
  passwordHash?: string;
  emailVerificado?: boolean;
  telefonoVerificado?: boolean;
  estado?: string;
  authProvider?: string;
}

export function createMockUser(overrides: CreateUserOverrides = {}) {
  return db.user.create({
    nombres: overrides.nombres ?? 'Brayan',
    apellidos: overrides.apellidos ?? 'Marin',
    email: overrides.email ?? 'brayan@moltech.test',
    telefono: overrides.telefono ?? null,
    passwordHash: overrides.passwordHash ?? 'password123',
    emailVerificado: overrides.emailVerificado ?? true,
    telefonoVerificado: overrides.telefonoVerificado ?? false,
    estado: overrides.estado ?? 'activo',
    authProvider: overrides.authProvider ?? 'email',
    fechaRegistro: new Date().toISOString(),
  });
}

/**
 * Strips internal fields (passwordHash) from a user record before
 * sending in API responses. Mirrors what the real backend would do.
 */
export function toPublicUser(user: ReturnType<typeof createMockUser>) {
  return {
    id: user.id,
    nombres: user.nombres,
    apellidos: user.apellidos,
    email: user.email,
    telefono: user.telefono,
    emailVerificado: user.emailVerificado,
    telefonoVerificado: user.telefonoVerificado,
    estado: user.estado,
    authProvider: user.authProvider,
    fechaRegistro: user.fechaRegistro,
  };
}

/**
 * Creates a default seed user for development. Called once during MSW init.
 */
export function seedDefaultUsers(): void {
  // Idempotent: only create if no users exist
  const existing = db.user.findMany({ where: {} });
  if (existing.length === 0) {
    createMockUser({
      email: 'brayan@moltech.test',
      passwordHash: 'password123',
    });
    createMockUser({
      email: 'suspended@moltech.test',
      passwordHash: 'password123',
      estado: 'suspendido',
    });
    createMockUser({
      email: 'unverified@moltech.test',
      passwordHash: 'password123',
      emailVerificado: false,
    });
  }
}
