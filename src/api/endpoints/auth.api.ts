import { apiClient } from '@/api/client';
import {
  AuthSessionSchema,
  RegisterResponseSchema,
  SocialAuthSessionSchema,
  UserSchema,
  type AuthSession,
  type ForgotPasswordInput,
  type LoginInput,
  type RegisterInput,
  type RegisterResponse,
  type ResendVerificationInput,
  type ResetPasswordInput,
  type SocialAuthSession,
  type SocialLoginInput,
  type User,
  type VerifyEmailInput,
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
   * the verification flow (verify-email screen) on success. Tokens are
   * issued on the subsequent `verifyEmail` call.
   */
  async register(input: RegisterInput): Promise<RegisterResponse> {
    const response = await apiClient.post('/auth/register', input);
    return RegisterResponseSchema.parse(response.data);
  },

  /**
   * Verifies the email OTP code and, on success, returns a full
   * authenticated session (tokens + user) just like /auth/login. Caller
   * must persist tokens via the repository so the app boots into the
   * authenticated state.
   *
   * Errors: `400 TOKEN_INVALID` for wrong / expired codes (and for
   * unknown emails — anti-enumeration on the backend).
   */
  async verifyEmail(input: VerifyEmailInput): Promise<AuthSession> {
    const response = await apiClient.post('/auth/verify-email', input);
    return AuthSessionSchema.parse(response.data);
  },

  /**
   * Requests a fresh verification code by email. Backend always replies
   * `200 null` to prevent enumeration — unknown email, already-verified
   * user, and within-cooldown requests all look the same. There is a
   * 60s per-email cooldown enforced on the back; the UI mirrors it.
   */
  async resendVerification(input: ResendVerificationInput): Promise<void> {
    await apiClient.post('/auth/resend-verification', input);
  },

  /**
   * Requests a password-reset code by email. Backend always replies
   * `200 null` (anti-enumeration). Also used to RESEND the reset code
   * if the user lost it — the backend invalidates any previous
   * unused token and issues a new one.
   */
  async forgotPassword(input: ForgotPasswordInput): Promise<void> {
    await apiClient.post('/auth/forgot-password', input);
  },

  /**
   * Completes the password reset by submitting the code + new password.
   * Returns `200 null` on success; `400 TOKEN_INVALID` if the code is
   * wrong/expired.
   */
  async resetPassword(input: ResetPasswordInput): Promise<void> {
    await apiClient.post('/auth/reset-password', input);
  },

  async socialLogin(input: SocialLoginInput): Promise<SocialAuthSession> {
    const response = await apiClient.post('/auth/social-login', input);
    return SocialAuthSessionSchema.parse(response.data);
  },

  /**
   * Logs out server-side: the backend verifies the refresh token,
   * revokes its entire family in Redis, and emits an audit event.
   * The body field name is `refreshToken` (camelCase); the request
   * interceptor converts it to `refresh_token` on the wire.
   *
   * May fail if the refresh token is invalid/expired — the back is
   * permissive (200 anyway) but a 400/401 from the network layer
   * still propagates here. The repository swallows the error and
   * clears local state regardless, so the user is always signed
   * out client-side.
   */
  async logout(input: { refreshToken: string }): Promise<void> {
    await apiClient.post('/auth/logout', input);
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
