/**
 * Query key factory.
 *
 * Reference: docs/ARCHITECTURE.md (Query layer).
 *
 * Hierarchical pattern: each domain exposes an `all` root key for bulk
 * invalidation, plus narrower factories for specific queries. Always use
 * these factories — never hand-write key arrays — so invalidation stays
 * consistent across the app.
 */

export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    session: () => [...queryKeys.auth.all, 'session'] as const,
    user: () => [...queryKeys.auth.all, 'user'] as const,
    me: () => [...queryKeys.auth.all, 'me'] as const,
  },
} as const;
