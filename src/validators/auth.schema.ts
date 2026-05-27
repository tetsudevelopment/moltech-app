import { z } from 'zod';

import { IsoDateSchema, UuidSchema } from '@/validators/common.schema';

/**
 * Auth domain schemas (Zod v4).
 *
 * Reference: docs/API_CONTRACT.md sec 7.1 (auth endpoints),
 * moltech_api auth.controller.ts (response shapes).
 *
 * Convention: the backend ships English snake_case on the wire
 * (`first_name`, `email_verified`, `is_new_user`, ...). The mobile
 * client's request/response interceptors convert snake_case ↔ camelCase
 * automatically. These schemas therefore work in English camelCase.
 *
 * Schemas use `z.looseObject` for User so the backend can add new fields
 * without breaking the client.
 */

/** Auth provider — back's `auth_provider_enum`. Apple intentionally absent: not supported server-side. */
export const AuthProviderSchema = z.enum(['email', 'google', 'facebook']);

/** User role — back's `user_role_enum`. */
export const UserRoleSchema = z.enum(['user', 'admin', 'superadmin']);

/** User account status — back's `user_status_enum`. */
export const UserStatusSchema = z.enum(['active', 'suspended', 'inactive', 'pending_verification']);

/**
 * Gender values shown by the Edit Profile UI. The backend does NOT
 * validate or persist this field today — kept here as a client-only
 * shape until the back adds a `gender` column.
 */
export const GenderSchema = z.enum(['male', 'female', 'other', 'prefer_not_to_say']);

/**
 * Minimal user shape returned in auth responses. z.looseObject allows
 * extra unknown fields without failing parse.
 *
 * Notes:
 * - `firstName`, `lastName`, `email`, `phone`, `emailVerified`,
 *   `authProvider`, `role`, `status`, `createdAt` — present in all
 *   auth responses (login / register / social-login / verify-email).
 * - `phoneVerified`, `photoUrl`, `country`, `city`, `address` — present
 *   only in GET /users/me; optional in this schema so login responses
 *   parse cleanly.
 * - `birthDate`, `gender`, `documentNumber` — NOT exposed by the
 *   backend today; reserved for when the back adds them. Edit Profile
 *   reads them as nullable and falls back to safe defaults.
 */
export const UserSchema = z.looseObject({
  id: UuidSchema,
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.email().nullable().optional(),
  phone: z.string().max(20).nullable().optional(),
  emailVerified: z.boolean(),
  phoneVerified: z.boolean().optional(),
  status: UserStatusSchema,
  authProvider: AuthProviderSchema,
  role: UserRoleSchema,
  createdAt: IsoDateSchema,
  photoUrl: z.string().nullable().optional(),
  country: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  // TODO(back): not exposed by the backend today. Add once the
  // /users/me response includes them.
  birthDate: z.string().nullable().optional(),
  gender: GenderSchema.nullable().optional(),
  documentNumber: z.string().max(50).nullable().optional(),
});

/** Tokens returned by login/social-login/refresh/verify-email. */
export const TokenPairSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

/** Full session object (login response). */
export const AuthSessionSchema = z.object({
  user: UserSchema,
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  expiresIn: z.number().int().positive(),
});

/** Social login adds isNewUser flag. */
export const SocialAuthSessionSchema = AuthSessionSchema.extend({
  isNewUser: z.boolean(),
});

/**
 * Register response — does NOT include tokens. The backend requires
 * email/OTP verification before the user can log in. The UI is expected
 * to take the user to the verification flow on success.
 */
export const RegisterResponseSchema = z.object({
  user: UserSchema,
  verificationRequired: z.literal(true),
});

/** Refresh response — new token pair + expiry. */
export const RefreshResponseSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  expiresIn: z.number().int().positive(),
});

// ===== Input schemas (client-side validation before sending) =====

/**
 * Strong password policy: min 8 chars, at least one uppercase letter,
 * at least one digit. Used by Register signup and Change Password.
 *
 * The matching live-checks shown in the UI (PasswordStrengthChecks)
 * derive from PASSWORD_RULES below — keep both in sync.
 */
export const passwordSchema = z.string().min(8).regex(/[A-Z]/).regex(/\d/);

/**
 * Colombian mobile format the backend accepts. Mirrors
 * moltech_api `common.schema.ts` → ColombianMobileSchema. Must match
 * exactly — the backend rejects anything else with VALIDATION_ERROR.
 *
 * Format: `+57` + `3` + 9 digits = 13 chars total (e.g. +573001234567).
 */
export const COLOMBIAN_MOBILE_REGEX = /^\+573[0-9]{9}$/;

/** The 10 digits the user types after the visual `+57` prefix. Must start with 3. */
export const COLOMBIAN_MOBILE_LOCAL_REGEX = /^3[0-9]{9}$/;

export const PASSWORD_RULES = [
  { id: 'minLength', test: (value: string) => value.length >= 8 },
  { id: 'uppercase', test: (value: string) => /[A-Z]/.test(value) },
  { id: 'number', test: (value: string) => /\d/.test(value) },
] as const;

export type PasswordRuleId = (typeof PASSWORD_RULES)[number]['id'];

/**
 * 6-digit numeric OTP code emitted by the backend for email
 * verification and password reset. Backend regex: `^\d{6}$`.
 */
export const OtpCodeSchema = z.string().regex(/^\d{6}$/);

export const VerifyEmailInputSchema = z.object({
  email: z.email(),
  code: OtpCodeSchema,
});

export const ResendVerificationInputSchema = z.object({
  email: z.email(),
});

export const ForgotPasswordInputSchema = z.object({
  email: z.email(),
});

/**
 * Note on field naming: the backend's ResetPasswordSchema calls this
 * field `token` while VerifyEmailSchema calls the identical 6-digit OTP
 * `code`. We mirror the back's wire name here. See engram topic
 * `email-verification/debt-back-reset-token-naming` for the cleanup
 * we want to push to the back to unify both endpoints under `code`.
 */
export const ResetPasswordInputSchema = z.object({
  email: z.email(),
  token: OtpCodeSchema,
  newPassword: passwordSchema,
});

export const LoginInputSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export const RegisterInputSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.email(),
  phone: z.string().regex(COLOMBIAN_MOBILE_REGEX).optional(),
  password: passwordSchema,
  acceptedPolicy: z.literal(true),
});

export const SocialLoginInputSchema = z.object({
  provider: z.enum(['google', 'facebook']),
  idToken: z.string().min(1),
});

export const RefreshInputSchema = z.object({
  refreshToken: z.string().min(1),
});

// ===== Type exports =====

export type AuthProvider = z.infer<typeof AuthProviderSchema>;
export type UserRole = z.infer<typeof UserRoleSchema>;
export type UserStatus = z.infer<typeof UserStatusSchema>;
export type Gender = z.infer<typeof GenderSchema>;
export type User = z.infer<typeof UserSchema>;
export type TokenPair = z.infer<typeof TokenPairSchema>;
export type AuthSession = z.infer<typeof AuthSessionSchema>;
export type SocialAuthSession = z.infer<typeof SocialAuthSessionSchema>;
export type RegisterResponse = z.infer<typeof RegisterResponseSchema>;
export type LoginInput = z.infer<typeof LoginInputSchema>;
export type RegisterInput = z.infer<typeof RegisterInputSchema>;
export type SocialLoginInput = z.infer<typeof SocialLoginInputSchema>;
export type VerifyEmailInput = z.infer<typeof VerifyEmailInputSchema>;
export type ResendVerificationInput = z.infer<typeof ResendVerificationInputSchema>;
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordInputSchema>;
export type ResetPasswordInput = z.infer<typeof ResetPasswordInputSchema>;
