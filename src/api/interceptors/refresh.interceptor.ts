import axios, { type AxiosError, type AxiosInstance, type AxiosResponse } from 'axios';

import { refreshAuthToken } from '@/api/endpoints/refresh.api';
import { ApiError } from '@/api/error';
import '@/api/types/internal'; // module augmentation for _retryAttempted
import { GoogleSignin } from '@/services/google-auth';
import { secureStorage } from '@/storage/secure.storage';

/**
 * Clears the Google Sign-In SDK's cached account. Silent on failure: the
 * user may have logged in with email/password (no Google session), or the
 * SDK may be unconfigured in dev. Neither case should block the cleanup.
 */
async function safeGoogleSignOut(): Promise<void> {
  try {
    await GoogleSignin.signOut();
  } catch {
    /* silent — see comment above */
  }
}

/**
 * Refresh token rotation interceptor.
 *
 * Reference: docs/API_CONTRACT.md sec 7.1, docs/SECURITY.md sec 4.2-4.3.
 *
 * Flow on 401 with TOKEN_EXPIRED code:
 * 1. If this request was already retried, fail (prevent infinite loop).
 * 2. Acquire the shared refresh promise (mutex):
 *    - If a refresh is in flight, await it.
 *    - Otherwise, start a new refresh and store the promise.
 * 3. On refresh success: update SecureStore, retry original request with
 *    new token.
 * 4. On refresh failure: clear SecureStore, invoke onAuthFailure callback,
 *    reject the original request.
 */

interface RefreshInterceptorOptions {
  /**
   * Called when refresh fails permanently (REFRESH_TOKEN_REUSED, 401, 403,
   * or refresh endpoint unreachable). The callback should clear app state
   * and redirect to login. The callback runs AFTER tokens are cleared from
   * SecureStore.
   */
  onAuthFailure: () => void | Promise<void>;
}

let refreshPromise: Promise<string> | null = null;

async function performRefresh(): Promise<string> {
  const tokens = await secureStorage.getTokens();
  if (tokens === null) {
    throw new ApiError({
      code: 'NO_REFRESH_TOKEN',
      message: 'No refresh token available.',
      httpStatus: 0,
    });
  }
  const newTokens = await refreshAuthToken(tokens.refreshToken);
  await secureStorage.setTokens(newTokens);
  return newTokens.accessToken;
}

function isUnauthorizedTokenExpired(error: AxiosError): boolean {
  if (error.response?.status !== 401) {
    return false;
  }
  const body = error.response.data as { error?: { code?: string } | null };
  // Treat both TOKEN_EXPIRED and TOKEN_INVALID as refreshable; backend
  // emits these distinctly but both warrant a fresh access token attempt.
  const errorCode = body.error?.code;
  return errorCode === 'TOKEN_EXPIRED' || errorCode === 'TOKEN_INVALID';
}

export function attachRefreshInterceptor(
  client: AxiosInstance,
  options: RefreshInterceptorOptions,
): void {
  client.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: unknown) => {
      if (!axios.isAxiosError(error)) {
        return Promise.reject(error);
      }

      const originalConfig = error.config;
      if (originalConfig === undefined) {
        return Promise.reject(error);
      }

      // Loop prevention: don't retry if this request was already retried.
      if (originalConfig._retryAttempted === true) {
        return Promise.reject(error);
      }

      if (!isUnauthorizedTokenExpired(error)) {
        return Promise.reject(error);
      }

      // Mark to prevent re-entry on the retry below.
      originalConfig._retryAttempted = true;

      try {
        // Mutex: share the in-flight refresh promise.
        if (refreshPromise === null) {
          refreshPromise = performRefresh().finally(() => {
            refreshPromise = null;
          });
        }
        const newAccessToken = await refreshPromise;

        // Retry the original request with the new token.
        // The request interceptor will read the fresh token from SecureStore,
        // but we set it explicitly here as a safeguard.
        originalConfig.headers.set('Authorization', `Bearer ${newAccessToken}`);
        return await client.request(originalConfig);
      } catch {
        // Refresh failed permanently. Treat as an involuntary logout: clear
        // tokens + cached user AND the Google SDK cache so the next social
        // sign-in shows the account picker. All three run in parallel —
        // each is a local operation, none blocks the others.
        await Promise.all([
          secureStorage.clearTokens(),
          secureStorage.clearUser(),
          safeGoogleSignOut(),
        ]);
        await options.onAuthFailure();
        // Reject with the ORIGINAL error so callers see the 401 context.
        return Promise.reject(error);
      }
    },
  );
}
