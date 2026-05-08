import { z } from 'zod';

import { IsoDateSchema, UuidSchema } from '@/validators/common.schema';

/**
 * Auth domain schemas (Zod v4).
 *
 * Reference: docs/API_CONTRACT.md sec 7.1 (auth endpoints),
 * database/moltech_dbdiagram.dbml (usuarios table).
 *
 * Schemas use a minimal v1 subset of user fields. The .loose() variant
 * allows the backend to add new fields without breaking the client.
 * Add new fields here as components need them.
 */

/** Auth provider — includes 'apple' defensively (App Store guideline 4.8). */
export const AuthProviderSchema = z.enum(['email', 'google', 'facebook', 'apple']);

/** User account status. */
export const UserStatusSchema = z.enum(['activo', 'suspendido', 'inactivo']);

/**
 * Minimal user shape returned in auth responses.
 * z.looseObject allows extra unknown fields without failing parse.
 */
export const GeneroSchema = z.enum(['masculino', 'femenino', 'otro', 'prefiero_no_decir']);

export const UserSchema = z.looseObject({
  id: UuidSchema,
  nombres: z.string().min(1).max(100),
  apellidos: z.string().min(1).max(100),
  email: z.email().nullable().optional(),
  telefono: z.string().max(20).nullable().optional(),
  emailVerificado: z.boolean(),
  telefonoVerificado: z.boolean(),
  estado: UserStatusSchema,
  authProvider: AuthProviderSchema,
  fechaRegistro: IsoDateSchema,
  // Optional profile fields used by the Editar Perfil screen. The backend
  // surfaces them when known; missing values fall back to safe defaults
  // in the form.
  fechaNacimiento: z.string().nullable().optional(),
  genero: GeneroSchema.nullable().optional(),
  documentoNumero: z.string().max(50).nullable().optional(),
});

/** Tokens returned by login/register/refresh. */
export const TokenPairSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

/** Full session object (login/register response). */
export const AuthSessionSchema = z.object({
  user: UserSchema,
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

/** Social login adds isNewUser flag. */
export const SocialAuthSessionSchema = AuthSessionSchema.extend({
  isNewUser: z.boolean(),
});

/** Refresh response (no user, just new tokens). */
export const RefreshResponseSchema = TokenPairSchema;

// ===== Input schemas (client-side validation before sending) =====

/**
 * Strong password policy: min 8 chars, at least one uppercase letter,
 * at least one digit. Used by Register signup and Change Password.
 *
 * The matching live-checks shown in the UI (PasswordStrengthChecks)
 * derive from PASSWORD_RULES below — keep both in sync.
 */
export const passwordSchema = z.string().min(8).regex(/[A-Z]/).regex(/\d/);

export const PASSWORD_RULES = [
  { id: 'minLength', test: (value: string) => value.length >= 8 },
  { id: 'uppercase', test: (value: string) => /[A-Z]/.test(value) },
  { id: 'number', test: (value: string) => /\d/.test(value) },
] as const;

export type PasswordRuleId = (typeof PASSWORD_RULES)[number]['id'];

export const LoginInputSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export const RegisterInputSchema = z.object({
  nombres: z.string().min(1).max(100),
  apellidos: z.string().min(1).max(100),
  email: z.email(),
  telefono: z.string().max(20).optional(),
  password: passwordSchema,
  aceptaPolitica: z.literal(true), // must be true
});

export const SocialLoginInputSchema = z.object({
  provider: z.enum(['google', 'facebook', 'apple']),
  idToken: z.string().min(1),
});

export const RefreshInputSchema = z.object({
  refreshToken: z.string().min(1),
});

// ===== Type exports =====

export type AuthProvider = z.infer<typeof AuthProviderSchema>;
export type UserStatus = z.infer<typeof UserStatusSchema>;
export type User = z.infer<typeof UserSchema>;
export type TokenPair = z.infer<typeof TokenPairSchema>;
export type AuthSession = z.infer<typeof AuthSessionSchema>;
export type SocialAuthSession = z.infer<typeof SocialAuthSessionSchema>;
export type LoginInput = z.infer<typeof LoginInputSchema>;
export type RegisterInput = z.infer<typeof RegisterInputSchema>;
export type SocialLoginInput = z.infer<typeof SocialLoginInputSchema>;
