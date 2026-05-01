---
name: moltech-api-integration
description: Use this skill whenever creating, modifying, or consuming API integrations in the MOLTECH mobile app. Triggers include any mention of "endpoint", "API call", "fetch data", "axios", "interceptor", "TanStack Query", "useQuery", "useMutation", "API client", "request", "response", "HTTP error", "auth header", "refresh token", "Zod schema for API", "DTO", "envelope". Also triggers when adding a new endpoint, building a new screen that needs data, handling API errors, mocking responses with MSW, or wiring up a feature to backend data. Use this skill any time HTTP / network code is being written for MOLTECH, even if the user only says "fetch the user" or "load the stations" — backend integration code in this project must follow this skill's contract.
---

# MOLTECH — API Integration Standard

This skill defines how to integrate with the MOLTECH backend API. Every API call, every endpoint, every query/mutation must follow this standard.

## Project context

- **Backend status:** Specification-first. Backend may not exist yet; we mock with MSW.
- **Contract source of truth:** `API_CONTRACT.md`. If a request/response doesn't match it, it's a bug.
- **Stack:** Axios + TanStack Query (React Query) + Zod for validation.
- **Architecture:** API client lives in `src/api/`; query hooks in `src/queries/`; components consume only via query hooks.

## API contract essentials

Every response from the MOLTECH API uses this envelope:

```typescript
interface ApiResponse<T> {
  data: T | null;
  meta: ApiMeta | null;
  error: ApiError | null;
}
```

- Successful responses have `data`; failed have `error`. Never both.
- JSON keys are `camelCase`.
- Decimals are sent as `string` (use `decimal.js` for math).
- Dates are ISO 8601 with timezone.
- IDs are UUID v4.
- URLs are versioned: `/api/v1/...`.

See `API_CONTRACT.md` for full details.

## Mandatory rules

### Layer rules

- Components **never** import from `src/api/`. They use `src/queries/` or `src/hooks/business/`.
- Query hooks (`src/queries/*.queries.ts`) call API functions from `src/api/endpoints/*.api.ts`.
- API functions return `data` already unwrapped from envelope. Errors are thrown as `ApiError` instances.
- Every response is validated with Zod before being returned.

### Tokens and auth

- Tokens are read by the Axios interceptor from SecureStore. **Never** read tokens in components or query hooks.
- Refresh logic is handled by interceptor. **Never** manually refresh tokens in business code.
- Authenticated endpoints don't need to add `Authorization` manually — interceptor does it.

### Idempotency

- Endpoints that create resources or charge money REQUIRE `Idempotency-Key` header.
- Generate UUID v4 client-side. Pass via mutation options.
- Required for: `POST /rentals`, `POST /payments`, `POST /payment-methods`, `POST /payments/{id}/retry`.

## Standard files when adding a new endpoint

Adding a new endpoint requires touching THESE files in order:

### 1. `src/validators/<entity>.schema.ts` — Zod schemas

```typescript
import { z } from 'zod';

import { UuidSchema, IsoDateSchema } from './common.schema';

export const StationSchema = z.object({
  id: UuidSchema,
  nombre: z.string().min(1),
  ciudad: z.string().min(1),
  zona: z.string().nullable(),
  direccion: z.string(),
  latitud: z.number().min(-90).max(90),
  longitud: z.number().min(-180).max(180),
  tarifaPorHora: z.string(), // decimal as string
  moneda: z.string().default('COP'),
  capacidadTotal: z.number().int().nonnegative(),
  estado: z.enum(['en_linea', 'fuera_de_linea', 'mantenimiento']),
  fechaCreacion: IsoDateSchema,
});

export const StationListResponseSchema = z.array(StationSchema);

export type Station = z.infer<typeof StationSchema>;
```

**Schema is the source of truth. Types are inferred. Never duplicate the type.**

### 2. `src/api/endpoints/<entity>.api.ts` — API client functions

```typescript
import { apiClient } from '@/api/client';
import { StationSchema, StationListResponseSchema } from '@/validators/station.schema';

import type { Station } from '@/validators/station.schema';

export interface GetStationsFilters {
  ciudad?: string;
  estado?: string;
  latitud?: number;
  longitud?: number;
  radioKm?: number;
  page?: number;
  pageSize?: number;
}

export const stationsApi = {
  async getList(filters: GetStationsFilters = {}): Promise<Station[]> {
    const response = await apiClient.get('/stations', { params: filters });
    return StationListResponseSchema.parse(response.data);
  },

  async getById(id: string): Promise<Station> {
    const response = await apiClient.get(`/stations/${id}`);
    return StationSchema.parse(response.data);
  },
};
```

**Rules:**

- One `*.api.ts` per resource.
- Export object with methods, not loose functions.
- Every response goes through `Schema.parse(...)`. If parsing fails, an error is thrown — that's intended.
- The client interceptor already unwraps the envelope, so `response.data` is the `data` field.
- Errors from the interceptor are `ApiError` instances.

### 3. `src/queries/query-keys.ts` — Add new keys

```typescript
export const queryKeys = {
  // ...
  stations: {
    all: ['stations'] as const,
    lists: () => [...queryKeys.stations.all, 'list'] as const,
    list: (filters: GetStationsFilters) => [...queryKeys.stations.lists(), filters] as const,
    details: () => [...queryKeys.stations.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.stations.details(), id] as const,
  },
};
```

**Pattern:** factory of nested keys. Allows precise invalidation:
- `invalidateQueries({ queryKey: queryKeys.stations.all })` invalidates everything.
- `invalidateQueries({ queryKey: queryKeys.stations.detail(id) })` invalidates only one.

### 4. `src/queries/<entity>.queries.ts` — TanStack Query hooks

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { stationsApi, type GetStationsFilters } from '@/api/endpoints/stations.api';
import { queryKeys } from '@/queries/query-keys';

export function useStations(filters: GetStationsFilters = {}) {
  return useQuery({
    queryKey: queryKeys.stations.list(filters),
    queryFn: () => stationsApi.getList(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useStation(id: string) {
  return useQuery({
    queryKey: queryKeys.stations.detail(id),
    queryFn: () => stationsApi.getById(id),
    staleTime: 60 * 1000, // 1 minute
    enabled: Boolean(id),
  });
}
```

**Rules:**

- Always set `staleTime` explicitly. Default is 0 (always stale) which causes excessive refetches.
- Use `enabled` for queries that depend on a value being present.
- For mutations, always invalidate related queries on success.

### 5. Mutation example with idempotency

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';

import { rentalsApi } from '@/api/endpoints/rentals.api';
import { queryKeys } from '@/queries/query-keys';

import type { CreateRentalInput } from '@/validators/rental.schema';

export function useCreateRental() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateRentalInput) => {
      const idempotencyKey = Crypto.randomUUID();
      return rentalsApi.create(input, idempotencyKey);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.rentals.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.stations.all });
    },
  });
}
```

### 6. `src/mocks/handlers/<entity>.handlers.ts` — MSW mocks

While backend doesn't exist, every endpoint has a mock:

```typescript
import { http, HttpResponse } from 'msw';

import { stationsFactory } from '@/mocks/factories/station.factory';

export const stationsHandlers = [
  http.get('/api/v1/stations', () => {
    const stations = Array.from({ length: 5 }, () => stationsFactory.build());
    return HttpResponse.json({
      data: stations,
      meta: {
        pagination: { page: 1, pageSize: 20, total: 5, totalPages: 1, hasNext: false, hasPrevious: false },
      },
      error: null,
    });
  }),

  http.get('/api/v1/stations/:id', ({ params }) => {
    const station = stationsFactory.build({ id: params.id as string });
    return HttpResponse.json({ data: station, meta: null, error: null });
  }),
];
```

## Error handling

### Error categories

```typescript
import { ApiError } from '@/api/errors';

try {
  await mutation.mutateAsync(input);
} catch (error) {
  if (error instanceof ApiError) {
    switch (error.code) {
      case 'STATION_OFFLINE':
        showToast(t('rental.errors.stationOffline'));
        return;
      case 'POWER_BANK_UNAVAILABLE':
        showToast(t('rental.errors.powerBankUnavailable'));
        return;
      case 'PAYMENT_DECLINED':
        router.push({ pathname: '/payment/declined', params: { reason: error.details.gatewayCode } });
        return;
      case 'RENTAL_ALREADY_ACTIVE':
        showToast(t('rental.errors.alreadyActive'));
        return;
    }
  }
  // Unknown error
  Sentry.captureException(error);
  showToast(t('common.errors.unexpected'));
}
```

### Never swallow errors silently

```typescript
// ❌ Wrong
try {
  await api.something();
} catch {
  // silently ignore
}

// ✅ Right
try {
  await api.something();
} catch (error) {
  logger.error('Something failed', { error });
  Sentry.captureException(error);
  // Decide: show feedback to user, or rethrow
}
```

## Integrating in components

```typescript
// In a screen / component
import { useStations } from '@/queries/stations.queries';

export function HomeScreen() {
  const { data: stations, isLoading, error, refetch } = useStations({ ciudad: 'Bogotá' });

  if (isLoading) return <Spinner />;
  if (error) return <EmptyState type="error" onRetry={refetch} />;
  if (!stations || stations.length === 0) return <EmptyState type="empty" />;

  return (
    <FlashList
      data={stations}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <StationCard station={item} />}
      estimatedItemSize={120}
    />
  );
}
```

## Hard prohibitions

These will cause PR rejection:

- Calling `axios` directly in components, hooks (other than `*.queries.ts`), or services.
- Returning the raw `response.data` envelope from API functions (must unwrap).
- Skipping Zod validation on responses.
- Using `any` for API response types.
- Hardcoded URLs in components or services. URLs come from `src/api/endpoints/` only.
- Manual token reading or refresh from anywhere outside the Axios interceptor.
- Query keys as plain strings instead of using `query-keys.ts` factory.
- Missing `staleTime` on `useQuery` (must be explicit, even if 0).
- `POST` mutations that create resources or charge money WITHOUT `Idempotency-Key`.
- Calling endpoints not documented in `API_CONTRACT.md`. If you need a new endpoint, propose it in the contract first.

## When adding a new endpoint — checklist

- [ ] Endpoint is documented in `API_CONTRACT.md` (or proposal in PR).
- [ ] Zod schema added in `src/validators/`.
- [ ] API function added in `src/api/endpoints/`.
- [ ] Query keys added in `src/queries/query-keys.ts`.
- [ ] Query/mutation hook added in `src/queries/`.
- [ ] MSW mock added in `src/mocks/handlers/`.
- [ ] Mock factory added/used from `src/mocks/factories/`.
- [ ] If mutation: invalidates correct queries on success.
- [ ] If creates resource or charges: includes `Idempotency-Key`.
- [ ] Test added: query hook test (component-level test of consumption).

## Related documents

- `API_CONTRACT.md` — Full API specification (source of truth).
- `ARCHITECTURE.md` — Layered Architecture rules.
- `SECURITY.md` — Token handling, certificate pinning, validation.
- `PROJECT_STRUCTURE.md` — Where each file lives.
