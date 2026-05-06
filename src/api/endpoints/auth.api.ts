import { apiClient } from '@/api/client';
import {
  AuthSessionSchema,
  SocialAuthSessionSchema,
  type AuthSession,
  type LoginInput,
  type RegisterInput,
  type SocialAuthSession,
  type SocialLoginInput,
} from '@/validators/auth.schema';

/**
 * Auth API endpoints.
 *
 * Reference: docs/API_CONTRACT.md sec 7.1.
 *
 * All functions use the main apiClient, which goes through the standard
 * interceptors (response unwrapping, refresh on 401, etc.) and validate
 * the response with the corresponding Zod schema.
 *
 * The refresh endpoint lives separately in refresh.api.ts to avoid an
 * import cycle through the refresh interceptor.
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
   * Logs out server-side. May fail if the access token is expired.
   * The repository swallows the error and clears local tokens regardless.
   */
  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },
};
