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
 * Behavior:
 * - login: validates email/password against mock db. Returns proper error
 *   codes for INVALID_CREDENTIALS, USER_SUSPENDED.
 * - register: creates a new user; rejects if email exists.
 * - refresh: rotates token pair (always succeeds for mock simplicity).
 * - social-login: stub returning a default user.
 * - logout: 204 no-op.
 */

interface LoginBody {
  email?: string;
  password?: string;
}

interface RegisterBody {
  nombres?: string;
  apellidos?: string;
  email?: string;
  telefono?: string;
  password?: string;
  aceptaPolitica?: boolean;
}

interface RefreshBody {
  refreshToken?: string;
}

interface SocialLoginBody {
  provider?: 'google' | 'facebook' | 'apple';
  idToken?: string;
}

function generateTokens() {
  return {
    accessToken: `mock_access_${Crypto.randomUUID()}`,
    refreshToken: `mock_refresh_${Crypto.randomUUID()}`,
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

    if (user.estado === 'suspendido') {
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
      typeof body.nombres !== 'string' ||
      typeof body.apellidos !== 'string' ||
      body.aceptaPolitica !== true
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
      nombres: body.nombres,
      apellidos: body.apellidos,
      email: body.email,
      telefono: body.telefono ?? null,
      passwordHash: body.password,
      emailVerificado: false,
      telefonoVerificado: false,
      estado: 'activo',
      authProvider: 'email',
      fechaRegistro: new Date().toISOString(),
    });

    return successEnvelope(
      {
        user: toPublicUser(newUser),
        ...generateTokens(),
      },
      201,
    );
  }),

  // POST /auth/refresh
  http.post('*/auth/refresh', async ({ request }) => {
    const body = (await request.json()) as RefreshBody;

    if (typeof body.refreshToken !== 'string' || body.refreshToken.length === 0) {
      return errorEnvelope('VALIDATION_ERROR', 'refreshToken es obligatorio.', 422);
    }

    // Mock simplification: any non-empty refreshToken is accepted.
    // Real backend would validate signature + check rotation log for reuse.
    return successEnvelope(generateTokens());
  }),

  // POST /auth/social-login
  http.post('*/auth/social-login', async ({ request }) => {
    const body = (await request.json()) as SocialLoginBody;

    if (body.provider !== 'google' && body.provider !== 'facebook' && body.provider !== 'apple') {
      return errorEnvelope('VALIDATION_ERROR', 'Provider inválido.', 422);
    }
    if (typeof body.idToken !== 'string' || body.idToken.length === 0) {
      return errorEnvelope('VALIDATION_ERROR', 'idToken es obligatorio.', 422);
    }

    // Mock: always returns the default user as if social login succeeded.
    let user = db.user.findFirst({
      where: { email: { equals: 'social@moltech.test' } },
    });

    let isNewUser = false;
    if (user === null) {
      user = db.user.create({
        nombres: 'Social',
        apellidos: 'User',
        email: 'social@moltech.test',
        telefono: null,
        passwordHash: '', // social users have no password
        emailVerificado: true,
        telefonoVerificado: false,
        estado: 'activo',
        authProvider: body.provider,
        fechaRegistro: new Date().toISOString(),
      });
      isNewUser = true;
    }

    return successEnvelope({
      user: toPublicUser(user),
      ...generateTokens(),
      isNewUser,
    });
  }),

  // POST /auth/logout
  http.post('*/auth/logout', () => successEnvelope(null, 204)),
];
