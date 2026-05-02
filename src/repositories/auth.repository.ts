import { authApi } from '@/api/endpoints/auth.api';
import { ApiError } from '@/api/error';
import { secureStorage } from '@/storage/secure.storage';

import type {
  AuthSession,
  LoginInput,
  RegisterInput,
  SocialAuthSession,
  SocialLoginInput,
} from '@/validators/auth.schema';

/**
 * Auth repository: combines auth API + SecureStore.
 *
 * Reference: docs/ARCHITECTURE.md (Repository pattern).
 *
 * Responsibilities:
 * - Login/register: call API + persist tokens.
 * - Logout: try API + always clear local tokens (pragmatic).
 * - Read stored tokens (for session restoration on app boot).
 */

export const authRepository = {
  async login(input: LoginInput): Promise<AuthSession> {
    const session = await authApi.login(input);
    await secureStorage.setTokens({
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
    });
    return session;
  },

  async register(input: RegisterInput): Promise<AuthSession> {
    const session = await authApi.register(input);
    await secureStorage.setTokens({
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
    });
    return session;
  },

  async socialLogin(input: SocialLoginInput): Promise<SocialAuthSession> {
    const session = await authApi.socialLogin(input);
    await secureStorage.setTokens({
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
    });
    return session;
  },

  /**
   * Logout: best effort. If the API call fails (e.g., 401 because access
   * token is expired and refresh failed), we still clear local tokens so
   * the user is logged out client-side. Server-side refresh stays valid
   * for its TTL but the client doesn't use it anymore.
   */
  async logout(): Promise<void> {
    try {
      await authApi.logout();
    } catch (error) {
      if (!(error instanceof ApiError)) {
        // Non-API errors are unexpected — re-throw for visibility
        throw error;
      }
      // Swallow ApiError: we want to log out locally regardless
    }
    await secureStorage.clearTokens();
  },

  /**
   * Returns the stored token pair if a session is active, or null.
   * Used at app boot to determine whether to show login or main flow.
   */
  async getStoredTokens() {
    return secureStorage.getTokens();
  },
};
