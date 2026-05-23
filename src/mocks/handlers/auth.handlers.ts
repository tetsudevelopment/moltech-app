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
 * - login: validates email/password against mock db. INVALID_CREDENTIALS,
 *   USER_SUSPENDED.
 * - register: creates a new user (verification_required: true, no tokens).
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

const MOCK_TOKEN_TTL_SECONDS = 15 * 60;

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
      return errorEnvelope('INVALID_CREDENTIALS', 'Email o contraseña incorrectos.', 401);
    }

    if (user.status === 'suspended') {
      return errorEnvelope('USER_SUSPENDED', 'Tu cuenta está suspendida.', 403);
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
