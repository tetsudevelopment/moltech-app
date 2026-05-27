import { z } from 'zod';

import { DecimalStringSchema, IsoDateSchema, UuidSchema } from '@/validators/common.schema';

/**
 * Station domain schemas (Zod v4).
 *
 * Reference: moltech_api stations.controller.ts (serializeStation),
 * docs/API_CONTRACT.md (stations endpoint).
 *
 * The backend serializes station fields as snake_case on the wire
 * (e.g. hourly_rate, total_capacity). The mobile response interceptor
 * camelCases the unwrapped envelope data before Zod parsing, so these
 * schemas work in camelCase.
 *
 * opening_time / closing_time are serialized as full ISO 8601 strings
 * via Date.toISOString() (e.g. "2024-01-01T06:00:00.000Z") — see
 * station-adapter.ts for how the HH:MM are extracted for open/closed logic.
 */

export const StationStatusSchema = z.enum(['online', 'offline', 'maintenance']);

export const PublicStationSchema = z.object({
  id: UuidSchema,
  name: z.string().min(1),
  city: z.string().min(1),
  zone: z.string().nullable(),
  address: z.string().min(1),
  latitude: DecimalStringSchema,
  longitude: DecimalStringSchema,
  hourlyRate: DecimalStringSchema,
  currency: z.string().min(1),
  totalCapacity: z.number().int().nonnegative(),
  status: StationStatusSchema,
  description: z.string().nullable(),
  openingTime: IsoDateSchema.nullable(),
  closingTime: IsoDateSchema.nullable(),
  createdAt: IsoDateSchema,
  availablePowerBanks: z.number().int().nonnegative(),
});

export const PublicStationListSchema = z.array(PublicStationSchema);

// ===== Type exports =====

export type StationStatus = z.infer<typeof StationStatusSchema>;
export type PublicStation = z.infer<typeof PublicStationSchema>;
