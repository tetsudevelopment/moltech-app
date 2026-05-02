import { z } from 'zod';

/**
 * Common Zod schemas reused across the project.
 *
 * Reference: docs/ARCHITECTURE.md "Helpers Zod compartidos".
 * Project uses Zod v4 syntax.
 */

/** UUID v4 string */
export const UuidSchema = z.uuid();

/** ISO 8601 date string with timezone offset */
export const IsoDateSchema = z.iso.datetime({ offset: true });

/** Decimal value as string (preserves precision for money) */
export const DecimalStringSchema = z.string().regex(/^-?\d+(\.\d+)?$/, 'Must be a numeric string');

/** API envelope error object (per API_CONTRACT.md sec 2.4) */
export const ApiErrorEnvelopeSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.unknown().optional(),
  requestId: z.string().optional(),
  timestamp: IsoDateSchema.optional(),
});

/** API envelope wrapper. Wraps a data schema. (Per API_CONTRACT.md sec 2.1) */
export function ApiEnvelopeSchema<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.object({
    data: dataSchema.nullable(),
    meta: z.unknown().nullable(),
    error: ApiErrorEnvelopeSchema.nullable(),
  });
}

export type ApiErrorEnvelope = z.infer<typeof ApiErrorEnvelopeSchema>;
