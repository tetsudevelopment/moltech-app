import * as Crypto from 'expo-crypto';
import { http } from 'msw';

import { db } from '@/mocks/db';
import { toPublicUser } from '@/mocks/factories/user.factory';
import { errorEnvelope, successEnvelope } from '@/mocks/utils';

/**
 * MSW handlers for /auth/* endpoints.
 *
 * Reference: docs/API_CONTRACT.md sec 7.1.
 *
 * Wire format mirrors the real backend (English snake_case). The front's
 * request interceptor converts outgoing camelCase to snake_case, so
 * incoming bodies are read as snake_case here. Responses are returned
 * in snake_case and the front's response interceptor converts them back
 * to camelCase before Zod parsing — identical path to a real backend.
 *
 * Behavior:
 * - login: validates email/password against mock db. UNAUTHORIZED (bad
 *   credentials / suspended / inactive), USER_NOT_VERIFIED (unverified
 *   email). Seed fixtures: suspended@moltech.test, unverified@moltech.test.
 * - register: creates a new user (verification_required: true, no tokens).
 * - verify-email: accepts MOCK_VALID_OTP and returns a session like login;
 *   any other code → TOKEN_INVALID.
 * - resend-verification: always 200 null (anti-enumeration).
 * - forgot-password: always 200 null (anti-enumeration).
 * - reset-password: accepts MOCK_VALID_OTP → 200 null; otherwise
 *   TOKEN_INVALID.
 * - refresh: rotates token pair (always succeeds for mock simplicity).
 * - social-login: stub returning a default user.
 * - logout: 204 no-op.
 */

interface LoginBody {
  email?: string;
  password?: string;
}

interface RegisterBody {
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  password?: string;
  accepted_policy?: boolean;
}

interface RefreshBody {
  refresh_token?: string;
}

interface SocialLoginBody {
  provider?: 'google' | 'facebook';
  id_token?: string;
}

interface VerifyEmailBody {
  email?: string;
  code?: string;
}

interface ResendVerificationBody {
  email?: string;
}

interface ForgotPasswordBody {
  email?: string;
}

interface ResetPasswordBody {
  email?: string;
  token?: string;
  new_password?: string;
}

const MOCK_TOKEN_TTL_SECONDS = 15 * 60;

/**
 * The single OTP the mocks accept for email verification and password
 * reset. The real backend emails a random 6-digit code; with no email
 * transport in the mock, local dev and tests use this fixed code. Any
 * other code is rejected with 400 TOKEN_INVALID — mirroring the backend,
 * which collapses wrong AND expired codes into a single TOKEN_INVALID
 * (verify-email.service.ts, reset-password.service.ts).
 */
const MOCK_VALID_OTP = '123456';

function generateTokens() {
  return {
    access_token: `mock_access_${Crypto.randomUUID()}`,
    refresh_token: `mock_refresh_${Crypto.randomUUID()}`,
    expires_in: MOCK_TOKEN_TTL_SECONDS,
  };
}

export const authHandlers = [
  // POST /auth/login
  http.post('*/auth/login', async ({ request }) => {
    const body = (await request.json()) as LoginBody;

    if (typeof body.email !== 'string' || typeof body.password !== 'string') {
      return errorEnvelope('VALIDATION_ERROR', 'Email y contraseña son obligatorios.', 422);
    }

    const user = db.user.findFirst({
      where: { email: { equals: body.email } },
    });

    if (user === null || user.passwordHash !== body.password) {
      // Mirrors the real backend: login.service.ts throws
      // `UnauthorizedException('Credenciales inválidas')` with a string
      // payload, so the global filter emits code UNAUTHORIZED (not a
      // specific INVALID_CREDENTIALS). See moltech_api login.service.ts.
      return errorEnvelope('UNAUTHORIZED', 'Credenciales inválidas', 401);
    }

    // Post-credential checks mirror moltech_api login.service.ts order and
    // codes: suspended/inactive use the generic UNAUTHORIZED (string payload
    // on the back), unverified uses the semantic USER_NOT_VERIFIED. All 401.
    if (user.status === 'suspended') {
      return errorEnvelope('UNAUTHORIZED', 'Cuenta suspendida', 401);
    }

    if (user.status === 'inactive') {
      return errorEnvelope('UNAUTHORIZED', 'Cuenta inactiva', 401);
    }

    if (!user.emailVerified) {
      return errorEnvelope('USER_NOT_VERIFIED', 'Email verification required', 401);
    }

    return successEnvelope({
      user: toPublicUser(user),
      ...generateTokens(),
    });
  }),

  // POST /auth/register
  http.post('*/auth/register', async ({ request }) => {
    const body = (await request.json()) as RegisterBody;

    if (
      typeof body.email !== 'string' ||
      typeof body.password !== 'string' ||
      typeof body.first_name !== 'string' ||
      typeof body.last_name !== 'string' ||
      body.accepted_policy !== true
    ) {
      return errorEnvelope('VALIDATION_ERROR', 'Faltan campos obligatorios.', 422);
    }

    const existing = db.user.findFirst({
      where: { email: { equals: body.email } },
    });

    if (existing !== null) {
      return errorEnvelope('EMAIL_ALREADY_EXISTS', 'Este email ya está registrado.', 409);
    }

    const newUser = db.user.create({
      firstName: body.first_name,
      lastName: body.last_name,
      email: body.email,
      phone: body.phone ?? null,
      passwordHash: body.password,
      emailVerified: false,
      phoneVerified: false,
      status: 'pending_verification',
      authProvider: 'email',
      role: 'user',
      createdAt: new Date().toISOString(),
    });

    return successEnvelope(
      {
        user: toPublicUser(newUser),
        verification_required: true,
      },
      201,
    );
  }),

  // POST /auth/verify-email
  http.post('*/auth/verify-email', async ({ request }) => {
    const body = (await request.json()) as VerifyEmailBody;

    if (typeof body.email !== 'string' || typeof body.code !== 'string') {
      return errorEnvelope('VALIDATION_ERROR', 'Email y código son obligatorios.', 422);
    }

    const user = db.user.findFirst({
      where: { email: { equals: body.email } },
    });

    // Anti-enumeration: unknown email and wrong/expired code both 400 TOKEN_INVALID.
    if (user === null || body.code !== MOCK_VALID_OTP) {
      return errorEnvelope('TOKEN_INVALID', 'Invalid or expired verification code', 400);
    }

    // Mock simplification: returns a session like /auth/login. Does not
    // persist the email_verified flip (mock state resets per run).
    return successEnvelope({
      user: toPublicUser(user),
      ...generateTokens(),
    });
  }),

  // POST /auth/resend-verification
  http.post('*/auth/resend-verification', async ({ request }) => {
    const body = (await request.json()) as ResendVerificationBody;

    if (typeof body.email !== 'string') {
      return errorEnvelope('VALIDATION_ERROR', 'Email es obligatorio.', 422);
    }

    // Anti-enumeration: unknown email, already-verified, and cooldown all
    // return 200 null — the backend never reveals which case occurred.
    return successEnvelope(null, 200);
  }),

  // POST /auth/forgot-password
  http.post('*/auth/forgot-password', async ({ request }) => {
    const body = (await request.json()) as ForgotPasswordBody;

    if (typeof body.email !== 'string') {
      return errorEnvelope('VALIDATION_ERROR', 'Email es obligatorio.', 422);
    }

    // Anti-enumeration: always 200 null regardless of whether the email exists.
    return successEnvelope(null, 200);
  }),

  // POST /auth/reset-password
  http.post('*/auth/reset-password', async ({ request }) => {
    const body = (await request.json()) as ResetPasswordBody;

    if (
      typeof body.email !== 'string' ||
      typeof body.token !== 'string' ||
      typeof body.new_password !== 'string'
    ) {
      return errorEnvelope(
        'VALIDATION_ERROR',
        'Email, código y nueva contraseña son obligatorios.',
        422,
      );
    }

    const user = db.user.findFirst({
      where: { email: { equals: body.email } },
    });

    // Anti-enumeration: unknown email and wrong/expired code both 400 TOKEN_INVALID.
    if (user === null || body.token !== MOCK_VALID_OTP) {
      return errorEnvelope('TOKEN_INVALID', 'Invalid or expired reset code', 400);
    }

    return successEnvelope(null, 200);
  }),

  // POST /auth/refresh
  http.post('*/auth/refresh', async ({ request }) => {
    const body = (await request.json()) as RefreshBody;

    if (typeof body.refresh_token !== 'string' || body.refresh_token.length === 0) {
      return errorEnvelope('VALIDATION_ERROR', 'refresh_token es obligatorio.', 422);
    }

    // Mock simplification: any non-empty refresh_token is accepted.
    // Real backend would validate signature + check rotation log for reuse.
    return successEnvelope(generateTokens());
  }),

  // POST /auth/social-login
  http.post('*/auth/social-login', async ({ request }) => {
    const body = (await request.json()) as SocialLoginBody;

    if (body.provider !== 'google' && body.provider !== 'facebook') {
      return errorEnvelope('VALIDATION_ERROR', 'Provider inválido.', 422);
    }
    if (typeof body.id_token !== 'string' || body.id_token.length === 0) {
      return errorEnvelope('VALIDATION_ERROR', 'id_token es obligatorio.', 422);
    }

    // Mock: always returns the default user as if social login succeeded.
    let user = db.user.findFirst({
      where: { email: { equals: 'social@moltech.test' } },
    });

    let isNewUser = false;
    if (user === null) {
      user = db.user.create({
        firstName: 'Social',
        lastName: 'User',
        email: 'social@moltech.test',
        phone: null,
        passwordHash: '', // social users have no password
        emailVerified: true,
        phoneVerified: false,
        status: 'active',
        authProvider: body.provider,
        role: 'user',
        createdAt: new Date().toISOString(),
      });
      isNewUser = true;
    }

    return successEnvelope({
      user: toPublicUser(user),
      ...generateTokens(),
      is_new_user: isNewUser,
    });
  }),

  // POST /auth/logout
  http.post('*/auth/logout', () => successEnvelope(null, 204)),
];
