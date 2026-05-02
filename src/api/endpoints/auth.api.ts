import { apiClient } from '@/api/client';
import { refreshClient } from '@/api/refresh-client';
import {
  AuthSessionSchema,
  RefreshResponseSchema,
  SocialAuthSessionSchema,
  type AuthSession,
  type LoginInput,
  type RegisterInput,
  type SocialAuthSession,
  type SocialLoginInput,
  type TokenPair,
} from '@/validators/auth.schema';

/**
 * Auth endpoints.
 *
 * Reference: docs/API_CONTRACT.md sec 7.1.
 *
 * All functions:
 * - Use the main apiClient (which goes through interceptors) EXCEPT refresh,
 *   which uses refreshClient to avoid loop.
 * - Validate the response with the corresponding Zod schema.
 * - Return the typed domain object (Session, TokenPair, etc.).
 *
 * Errors propagate as ApiError instances (thrown by the response interceptor).
 */

export const authApi = {
  async login(input: LoginInput): Promise<AuthSession> {
    const response = await apiClient.post('/auth/login', input);
    return AuthSessionSchema.parse(response.data);
  },

  async register(input: RegisterInput): Promise<AuthSession> {
    const response = await apiClient.post('/auth/register', input);
    return AuthSessionSchema.parse(response.data);
  },

  async socialLogin(input: SocialLoginInput): Promise<SocialAuthSession> {
    const response = await apiClient.post('/auth/social-login', input);
    return SocialAuthSessionSchema.parse(response.data);
  },

  /**
   * Refreshes the token pair. Uses refreshClient (no interceptors) to
   * avoid infinite loop if the refresh itself fails with 401.
   *
   * Note: the refresh response uses the standard envelope, so we have to
   * unwrap it manually since refreshClient does NOT have the unwrap
   * interceptor.
   */
  async refresh(refreshToken: string): Promise<TokenPair> {
    const response = await refreshClient.post('/auth/refresh', { refreshToken });
    // Manual envelope unwrap (no interceptor here)
    const body = response.data as { data?: unknown; error?: unknown };
    if (body.error !== null && body.error !== undefined) {
      // Backend returned an error envelope. We don't normalize it here —
      // the caller (refresh.interceptor.ts) is responsible for handling.
      throw new Error('Refresh failed: backend returned error envelope');
    }
    return RefreshResponseSchema.parse(body.data);
  },

  /**
   * Logs out server-side. May fail if the access token is expired.
   * The repository swallows the error and clears local tokens regardless.
   */
  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },
};
