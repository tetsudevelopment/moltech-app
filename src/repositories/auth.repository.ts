import { authApi } from '@/api/endpoints/auth.api';
import { ApiError } from '@/api/error';
import { GoogleSignin } from '@/services/google-auth';
import { secureStorage } from '@/storage/secure.storage';

import type {
  AuthSession,
  LoginInput,
  RegisterInput,
  RegisterResponse,
  SocialAuthSession,
  SocialLoginInput,
} from '@/validators/auth.schema';

/**
 * Auth repository: combines auth API + SecureStore.
 *
 * Reference: docs/ARCHITECTURE.md (Repository pattern).
 *
 * Responsibilities:
 * - Login/register/socialLogin: call API + persist tokens + persist user.
 * - Logout: try API + always clear local state (pragmatic).
 * - Read stored tokens / user (for session restoration on app boot).
 *
 * User persistence: the user object returned by login/register/socialLogin
 * is cached in SecureStore alongside the tokens. `useCurrentUser` reads
 * from there as the fast path until GET /users/me is wired up.
 */

export const authRepository = {
  async login(input: LoginInput): Promise<AuthSession> {
    const session = await authApi.login(input);
    await Promise.all([
      secureStorage.setTokens({
        accessToken: session.accessToken,
        refreshToken: session.refreshToken,
      }),
      secureStorage.setUser(session.user),
    ]);
    return session;
  },

  async register(input: RegisterInput): Promise<RegisterResponse> {
    // The real backend does NOT issue an active session on register —
    // the user must verify email/phone via OTP and then call login.
    // We deliberately do not persist anything here so RootNavigator
    // does not see a session and short-circuit the post-register flow.
    return authApi.register(input);
  },

  async socialLogin(input: SocialLoginInput): Promise<SocialAuthSession> {
    const session = await authApi.socialLogin(input);
    await Promise.all([
      secureStorage.setTokens({
        accessToken: session.accessToken,
        refreshToken: session.refreshToken,
      }),
      secureStorage.setUser(session.user),
    ]);
    return session;
  },

  /**
   * Logout: best effort. If the API call fails (e.g., 401 because access
   * token is expired and refresh failed), we still clear local state so
   * the user is logged out client-side. Server-side refresh stays valid
   * for its TTL but the client doesn't use it anymore.
   */
  async logout(): Promise<void> {
    // Clear the Google Sign-In SDK's cached account so the next
    // social-login attempt shows the account picker instead of silently
    // reusing the previous account. Silent on failure: the user may have
    // logged in with email/password (no Google session to clear) or the
    // SDK may be unconfigured in dev — neither should block the logout.
    try {
      await GoogleSignin.signOut();
    } catch {
      /* silent — see comment above */
    }

    try {
      await authApi.logout();
    } catch (error) {
      if (!(error instanceof ApiError)) {
        // Non-API errors are unexpected — re-throw for visibility
        throw error;
      }
      // Swallow ApiError: we want to log out locally regardless
    }
    await Promise.all([secureStorage.clearTokens(), secureStorage.clearUser()]);
  },

  /**
   * Returns the stored token pair if a session is active, or null.
   * Used at app boot to determine whether to show login or main flow.
   */
  async getStoredTokens() {
    return secureStorage.getTokens();
  },

  /**
   * Returns the stored user persisted at last login, or null.
   * Used by useCurrentUser as the fast-path source of truth.
   */
  async getStoredUser() {
    return secureStorage.getUser();
  },
};
