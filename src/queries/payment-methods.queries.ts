import { useQuery } from '@tanstack/react-query';

import { paymentMethodsApi } from '@/api/endpoints/payment-methods.api';
import { queryKeys } from '@/queries/query-keys';

/**
 * Payment methods query hooks.
 *
 * usePaymentMethods: fetches the authenticated user's saved payment methods.
 * Used in configurar-alquiler to resolve the default payment method id for
 * the rental creation request.
 *
 * staleTime: 5 min — payment methods change infrequently; a 5-minute window
 *   avoids refetching on every render of the checkout screen.
 * gcTime: 10 min — keep in cache while the user is in the rental flow;
 *   evict after they leave.
 */

export function usePaymentMethods() {
  return useQuery({
    queryKey: queryKeys.paymentMethods.list(),
    queryFn: () => paymentMethodsApi.list(),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}
