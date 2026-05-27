import type { StationFilters } from '@/api/endpoints/stations.api';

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
  stations: {
    all: ['stations'] as const,
    list: (filters?: StationFilters) => [...queryKeys.stations.all, 'list', filters ?? {}] as const,
  },
  powerBanks: {
    all: ['powerBanks'] as const,
    availableForStation: (stationId: string) =>
      [...queryKeys.powerBanks.all, 'availableForStation', stationId] as const,
  },
  paymentMethods: {
    all: ['paymentMethods'] as const,
    list: () => [...queryKeys.paymentMethods.all, 'list'] as const,
  },
} as const;
