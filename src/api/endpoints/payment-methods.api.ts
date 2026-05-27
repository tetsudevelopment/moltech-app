import { apiClient } from '@/api/client';
import { PaymentMethodListSchema, type PaymentMethod } from '@/validators/payment-method.schema';

/**
 * Payment methods API endpoints.
 *
 * Reference: moltech_api payment-methods.controller.ts,
 * docs/API_CONTRACT.md §7.5.
 *
 * All endpoints require a valid JWT (JwtAuthGuard on the controller).
 * The response interceptor unwraps the envelope and camelCases the data
 * before Zod parsing.
 *
 * The GET /payment-methods response has shape:
 *   { paymentMethods: PublicPaymentMethod[] }
 * After the response interceptor unwraps `data`, we get the camelCased
 * equivalent: { paymentMethods: [...] }. We access `.paymentMethods` directly.
 */

export const paymentMethodsApi = {
  /**
   * Lists all active payment methods for the authenticated user.
   * Returns an empty array if the user has no saved payment methods.
   */
  async list(): Promise<PaymentMethod[]> {
    const response = await apiClient.get('/payment-methods');
    // The backend returns { paymentMethods: [...] } under the envelope data field.
    // After camelCase transform by the response interceptor, the key is `paymentMethods`.
    const raw = (response.data as { paymentMethods: unknown }).paymentMethods;
    return PaymentMethodListSchema.parse(raw);
  },
};
