import { refreshClient } from '@/api/refresh-client';
import { RefreshResponseSchema } from '@/validators/auth.schema';

import type { TokenPair } from '@/validators/auth.schema';

/**
 * Refresh the access token using a valid refresh token.
 *
 * Uses refreshClient (a separate axios instance WITHOUT interceptors)
 * to avoid the infinite-loop problem: if this call goes through the
 * main apiClient and that client's refresh interceptor catches a 401,
 * it would try to refresh again, recursively.
 *
 * The interceptor's mutex (single in-flight refreshPromise) plus this
 * isolated client are the two safety nets that prevent runaway refresh.
 *
 * Living in its own file (not auth.api.ts) breaks the static import
 * cycle: auth.api.ts → client.ts → refresh.interceptor.ts → auth.api.ts.
 */
export async function refreshAuthToken(refreshToken: string): Promise<TokenPair> {
  const response = await refreshClient.post('/auth/refresh', { refreshToken });
  const body = response.data as { data?: unknown; error?: unknown };

  if (body.error !== null && body.error !== undefined) {
    throw new Error('Refresh failed: backend returned error envelope');
  }

  return RefreshResponseSchema.parse(body.data);
}
