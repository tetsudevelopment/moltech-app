import { z } from 'zod';

import { DecimalStringSchema, IsoDateSchema, UuidSchema } from '@/validators/common.schema';

/**
 * Rental domain schemas (Zod v4).
 *
 * Reference: moltech_api rentals.controller.ts, docs/API_CONTRACT.md §7.4.
 *
 * Wire format is snake_case; the response interceptor camelCases it before
 * Zod parsing, so all fields here are camelCase.
 *
 * Decimal fields (hourlyRate, estimatedCost, finalCost, discountApplied,
 * penalty) arrive as decimal strings — validated with DecimalStringSchema.
 * Use Number() only for COP integer display; use decimal.js for math.
 */

export const RentalStatusSchema = z.enum(['active', 'completed', 'cancelled', 'penalized']);

export const CreateRentalBodySchema = z.object({
  pickupStationId: UuidSchema,
  powerBankId: UuidSchema,
  paymentMethodId: UuidSchema,
  estimatedDurationHours: z.number().int().min(1),
});

export const RentalSchema = z.object({
  id: UuidSchema,
  userId: UuidSchema,
  powerBankId: UuidSchema,
  pickupStationId: UuidSchema,
  paymentMethodId: UuidSchema,
  couponId: UuidSchema.nullable(),
  startTime: IsoDateSchema,
  endTime: IsoDateSchema.nullable(),
  estimatedDurationHours: z.number().int().min(1),
  actualDurationHours: z.number().nullable(),
  hourlyRate: DecimalStringSchema,
  estimatedCost: DecimalStringSchema,
  finalCost: DecimalStringSchema.nullable(),
  currency: z.string().min(1),
  discountApplied: DecimalStringSchema,
  penalty: DecimalStringSchema,
  status: RentalStatusSchema,
  createdAt: IsoDateSchema,
  qrReturn: z.string().nullable(),
});

// ===== Type exports =====

export type CreateRentalBody = z.infer<typeof CreateRentalBodySchema>;
export type Rental = z.infer<typeof RentalSchema>;
export type RentalStatus = z.infer<typeof RentalStatusSchema>;
