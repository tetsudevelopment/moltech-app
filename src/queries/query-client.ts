import { QueryClient } from '@tanstack/react-query';

import { ApiError } from '@/api/error';

/**
 * TanStack Query client singleton.
 *
 * Reference: docs/API_CONTRACT.md sec 13.2 (retry policy), sec 13.3 (where
 * retries live — Query layer, NOT axios).
 *
 * Retry policy:
 * - Up to 2 retries (3 total attempts).
 * - Retry only network errors, timeouts, 5xx, 408, and 429.
 * - Do NOT retry 4xx client errors (validation, auth, not found, etc.).
 * - Refresh-driven 401s are handled by the axios refresh interceptor and
 *   never reach the Query retry layer.
 *
 * Backoff: exponential 1s / 2s / 4s, capped at 10s.
 */

const MAX_RETRIES = 2;
const BACKOFF_BASE_MS = 1000;
const BACKOFF_CAP_MS = 10000;
const RETRYABLE_STATUSES = new Set([408, 429]);

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_RETRIES) {
    return false;
  }
  if (!(error instanceof ApiError)) {
    // Unknown error shape — don't retry (could be a programming bug).
    return false;
  }
  if (error.isNetworkError) {
    return true;
  }
  if (error.httpStatus >= 500) {
    return true;
  }
  return RETRYABLE_STATUSES.has(error.httpStatus);
}

function retryDelay(attemptIndex: number): number {
  // attemptIndex is 0 for the first retry.
  const delay = BACKOFF_BASE_MS * 2 ** attemptIndex;
  return Math.min(delay, BACKOFF_CAP_MS);
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetry,
      retryDelay,
      // Reasonable defaults for a mobile app; per-query overrides as needed.
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
    mutations: {
      // Mutations are user-initiated; surface failures fast.
      retry: false,
    },
  },
});
