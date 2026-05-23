import { apiClient } from '@/api/client';
import {
  AuthSessionSchema,
  RegisterResponseSchema,
  SocialAuthSessionSchema,
  UserSchema,
  type AuthSession,
  type LoginInput,
  type RegisterInput,
  type RegisterResponse,
  type SocialAuthSession,
  type SocialLoginInput,
  type User,
} from '@/validators/auth.schema';

/**
 * Auth API endpoints.
 *
 * Reference: docs/API_CONTRACT.md sec 7.1.
 *
 * All functions use the main apiClient, which goes through the standard
 * interceptors (case transforms, response unwrapping, refresh on 401)
 * and validate the response with the corresponding Zod schema.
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

  /**
   * Registers a new account. Does NOT issue tokens — the back requires
   * email/OTP verification first. The caller must route the user into
   * the verification flow on success.
   */
  async register(input: RegisterInput): Promise<RegisterResponse> {
    const response = await apiClient.post('/auth/register', input);
    return RegisterResponseSchema.parse(response.data);
  },

  async socialLogin(input: SocialLoginInput): Promise<SocialAuthSession> {
    const response = await apiClient.post('/auth/social-login', input);
    return SocialAuthSessionSchema.parse(response.data);
  },

  /**
   * Logs out server-side. May fail if the access token is expired.
   * The repository swallows the error and clears local state regardless.
   */
  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  /**
   * Fetches the current user's profile from the backend.
   *
   * Backend route: GET /users/me (see moltech_api UsersController.getMe).
   * Requires a valid access token — the JWT auth guard rejects otherwise.
   *
   * Not yet wired into useCurrentUser — see the TODO there for the
   * fast-path / background-refetch pattern.
   */
  async getMe(): Promise<User> {
    const response = await apiClient.get('/users/me');
    return UserSchema.parse(response.data);
  },
};
