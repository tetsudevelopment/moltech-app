import { z } from 'zod';

import { IsoDateSchema, UuidSchema } from '@/validators/common.schema';

/**
 * Payment method domain schemas (Zod v4).
 *
 * Reference: moltech_api payment-methods.controller.ts (PublicPaymentMethod),
 * docs/API_CONTRACT.md §7.5.
 *
 * Wire format is snake_case; the response interceptor camelCases it before
 * Zod parsing. Schema confirmed from the backend controller serialize() function:
 *   id, user_id, type, cardholder_name, last_four_digits, expiry_month,
 *   expiry_year, is_default, status, created_at
 *
 * expiry_year is a 2-digit year (MM/YY convention, e.g. 28 = 2028). The accepted
 * range mirrors the backend DB constraint chk_payment_methods_expiry_year
 * (CHECK expiry_year BETWEEN 0 AND 99). "Not expired" validation lives in
 * utils/card-validation (isValidExpiry), NOT here — this schema only parses
 * what the backend can emit, so it must not be stricter than the DB.
 */

export const PaymentMethodStatusSchema = z.enum(['active', 'deleted']);

export const PaymentMethodTypeSchema = z.enum(['visa', 'mastercard', 'amex', 'diners', 'otro']);

export const PaymentMethodSchema = z.object({
  id: UuidSchema,
  userId: UuidSchema,
  type: PaymentMethodTypeSchema,
  cardholderName: z.string().min(1),
  lastFourDigits: z.string().length(4),
  expiryMonth: z.number().int().min(1).max(12),
  expiryYear: z.number().int().min(0).max(99), // 2-digit year (MM/YY); mirrors DB CHECK 0-99
  isDefault: z.boolean(),
  status: PaymentMethodStatusSchema,
  createdAt: IsoDateSchema,
});

export const PaymentMethodListSchema = z.array(PaymentMethodSchema);

// ===== Type exports =====

export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;
export type PaymentMethodStatus = z.infer<typeof PaymentMethodStatusSchema>;
export type PaymentMethodType = z.infer<typeof PaymentMethodTypeSchema>;
