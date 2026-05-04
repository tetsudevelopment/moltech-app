import axios from 'axios';

import { env } from '@/config/env';

/**
 * Minimal Axios instance used ONLY for the refresh token call.
 *
 * Why a separate client?
 * - The main apiClient has a response interceptor that retries 401s by
 *   calling refresh. If we used apiClient for the refresh request itself,
 *   a refresh failure (401) would trigger another refresh, infinite loop.
 * - This client has no response interceptor. It returns raw Axios responses;
 *   the refresh logic in refresh.interceptor.ts handles parsing and errors
 *   manually.
 *
 * Reference: docs/API_CONTRACT.md sec 7.1.
 */

const REFRESH_TIMEOUT_MS = 15000;

export const refreshClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: REFRESH_TIMEOUT_MS,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  // Same JSON-parsing override as apiClient (see client.ts for rationale).
  // Duplicated intentionally: the two clients are independent by design
  // (one has refresh interceptor, the other does not) — extracting a
  // shared createClient() helper is YAGNI until a third client appears.
  transformResponse: [
    (data: unknown) => {
      if (typeof data !== 'string') return data;
      if (data.length === 0) return null;
      try {
        return JSON.parse(data) as unknown;
      } catch {
        return data;
      }
    },
  ],
});
