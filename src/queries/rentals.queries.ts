import { useMutation } from '@tanstack/react-query';

import { rentalsApi } from '@/api/endpoints/rentals.api';

import type { CreateRentalBody, Rental } from '@/validators/rental.schema';

/**
 * Rentals mutation hooks.
 *
 * useCreateRental: POST /rentals mutation. Returns the created rental on
 * success, or throws an ApiError on failure. The Idempotency-Key is
 * minted at scan time (scan-qr-powerbank.tsx) and passed through as a
 * mutation variable so the same key is reused on retries of the same attempt.
 *
 * Error codes to handle at the call site (read from ApiError.code):
 *   USER_HAS_ACTIVE_RENTAL  — 409: user already has an active rental
 *   STATION_OFFLINE         — 409/422: station went offline
 *   POWER_BANK_UNAVAILABLE  — 409/422: power bank was rented by someone else
 *   PAYMENT_METHOD_NOT_FOUND — 404: payment method deleted between fetch and submit
 */

export function useCreateRental() {
  return useMutation<Rental, Error, { body: CreateRentalBody; idempotencyKey: string }>({
    mutationFn: ({ body, idempotencyKey }) => rentalsApi.create(body, idempotencyKey),
  });
}
