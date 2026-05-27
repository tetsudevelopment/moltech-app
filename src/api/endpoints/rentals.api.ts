import { apiClient } from '@/api/client';
import { RentalSchema, type CreateRentalBody, type Rental } from '@/validators/rental.schema';

/**
 * Rentals API endpoints.
 *
 * Reference: moltech_api rentals.controller.ts,
 * docs/API_CONTRACT.md §7.4.
 *
 * SECURITY: POST /rentals requires:
 *   - JwtAuthGuard (handled by apiClient auth interceptor)
 *   - Idempotency-Key: <UUID v4> header — mandatory, backend returns 400 if absent.
 *     The key is minted once per scan attempt in scan-qr-powerbank.tsx and carried
 *     as a route param to configurar-alquiler. Retries of the same attempt reuse the
 *     same key so the backend can dedup; a new scan mints a new key.
 *
 * The request body is camelCase here; the request interceptor converts it
 * to snake_case for the backend. The response interceptor unwraps the
 * envelope and camelCases the data before Zod parsing.
 *
 * Response shape: the backend wraps the rental as { rental: {...} } under the
 * envelope data field. After the response interceptor unwraps the envelope,
 * response.data is { rental: {...} }. We unwrap .rental before Zod parsing,
 * mirroring the pattern used in payment-methods.api.ts.
 */

export const rentalsApi = {
  /**
   * Creates a new rental.
   *
   * @param body - The rental request body (camelCase; interceptor converts to snake_case).
   * @param idempotencyKey - UUID v4 minted at scan time; scopes dedup to one attempt.
   */
  async create(body: CreateRentalBody, idempotencyKey: string): Promise<Rental> {
    const response = await apiClient.post('/rentals', body, {
      headers: { 'Idempotency-Key': idempotencyKey },
    });
    return RentalSchema.parse((response.data as { rental: unknown }).rental);
  },
};
