import { z } from 'zod';

import { UuidSchema } from '@/validators/common.schema';

/**
 * Power bank domain schemas (Zod v4).
 *
 * Reference: Slice A backend endpoint GET /stations/:id/power-banks.
 *
 * The response interceptor camelCases the unwrapped envelope data before
 * Zod parsing, so these schemas work in camelCase even though the wire
 * format from the backend uses snake_case.
 */

export const AvailablePowerBankSchema = z.object({
  id: UuidSchema,
  code: z.string().min(1),
  batteryLevel: z.number().int().min(0).max(100),
});

export const AvailablePowerBankListSchema = z.array(AvailablePowerBankSchema);

// ===== Type exports =====

export type AvailablePowerBank = z.infer<typeof AvailablePowerBankSchema>;
