import * as Crypto from 'expo-crypto';

import { authApi } from '@/api/endpoints/auth.api';
import { ApiError } from '@/api/error';
import { MOCK_USER } from '@/mocks/user';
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

/**
 * TEMPORARY: mock-based login while MSW + RN body transfer bug is being
 * investigated.
 *
 * Bug context: @mswjs/interceptors v0.42 + React Native + Hermes results
 * in MSW handlers receiving requests but the response body arriving
 * empty at Axios's transformResponse (length: 0, even though
 * Content-Length header reports the correct byte count).
 *
 * Affected: ALL endpoints that pass through MSW. Real backend (when
 * available) will work normally — Axios + transformResponse handle real
 * server responses fine.
 *
 * Strategy: short-circuit the auth methods to skip the API call entirely,
 * generating a local mock session. This unblocks UI development while
 * the MSW bug is parked.
 *
 * To restore real flow: delete USE_LOCAL_MOCK and the mock branches in
 * each method below. Everything else (apiClient, interceptors, schemas)
 * is intact.
 */
const USE_LOCAL_MOCK = true;

function makeMockTokens() {
  return {
    accessToken: `local_mock_access_${Crypto.randomUUID()}`,
    refreshToken: `local_mock_refresh_${Crypto.randomUUID()}`,
  };
}

export const authRepository = {
  async login(input: LoginInput): Promise<AuthSession> {
    if (USE_LOCAL_MOCK) {
      // TEMPORARY: skip API, return mock session
      const tokens = makeMockTokens();
      const session: AuthSession = {
        user: MOCK_USER,
        ...tokens,
      };
      await secureStorage.setTokens(tokens);
      return session;
    }
    const session = await authApi.login(input);
    await secureStorage.setTokens({
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
    });
    return session;
  },

  async register(input: RegisterInput): Promise<AuthSession> {
    if (USE_LOCAL_MOCK) {
      // TEMPORARY: skip API, return a mock session WITHOUT persisting
      // tokens. This simulates the verification-pending behaviour the
      // real backend will have: account is created and the response
      // shape is the same, but the client does not gain an active
      // session — the user must complete OTP verification and log in
      // explicitly. Persisting tokens here would race with the
      // RootNavigator (it sees hasSession=true and redirects to /(tabs)
      // before the post-register flow can run).
      const tokens = makeMockTokens();
      return {
        user: MOCK_USER,
        ...tokens,
      };
    }
    const session = await authApi.register(input);
    await secureStorage.setTokens({
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
    });
    return session;
  },

  async socialLogin(input: SocialLoginInput): Promise<SocialAuthSession> {
    if (USE_LOCAL_MOCK) {
      // TEMPORARY: skip API, return mock social session
      const tokens = makeMockTokens();
      const session: SocialAuthSession = {
        user: MOCK_USER,
        ...tokens,
        isNewUser: false,
      };
      await secureStorage.setTokens(tokens);
      return session;
    }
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
    if (USE_LOCAL_MOCK) {
      // TEMPORARY: skip API call, just clear local tokens
      await secureStorage.clearTokens();
      return;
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
