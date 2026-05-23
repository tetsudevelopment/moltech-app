import { db } from '@/mocks/db';

/**
 * Creates a user record in the mock database with reasonable defaults.
 * Override any field via the partial argument.
 */

interface CreateUserOverrides {
  firstName?: string;
  lastName?: string;
  email?: string | null;
  phone?: string | null;
  passwordHash?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  status?: string;
  authProvider?: string;
  role?: string;
}

export function createMockUser(overrides: CreateUserOverrides = {}) {
  return db.user.create({
    firstName: overrides.firstName ?? 'Brayan',
    lastName: overrides.lastName ?? 'Marin',
    email: overrides.email ?? 'brayan@moltech.test',
    phone: overrides.phone ?? null,
    passwordHash: overrides.passwordHash ?? 'password123',
    emailVerified: overrides.emailVerified ?? true,
    phoneVerified: overrides.phoneVerified ?? false,
    status: overrides.status ?? 'active',
    authProvider: overrides.authProvider ?? 'email',
    role: overrides.role ?? 'user',
    createdAt: new Date().toISOString(),
  });
}

/**
 * Serializes a mock user into the wire shape the real backend emits
 * (English snake_case). The front's response interceptor will turn
 * these into camelCase before Zod parsing — exactly the same path as
 * a real backend response.
 */
export function toPublicUser(user: ReturnType<typeof createMockUser>) {
  return {
    id: user.id,
    first_name: user.firstName,
    last_name: user.lastName,
    email: user.email,
    phone: user.phone,
    email_verified: user.emailVerified,
    phone_verified: user.phoneVerified,
    status: user.status,
    auth_provider: user.authProvider,
    role: user.role,
    created_at: user.createdAt,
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
      status: 'suspended',
    });
    createMockUser({
      email: 'unverified@moltech.test',
      passwordHash: 'password123',
      emailVerified: false,
    });
  }
}
