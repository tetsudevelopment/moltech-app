---
name: moltech-payment-flow
description: Use this skill ANY time payment-related code is being written, modified, or reviewed in the MOLTECH mobile app. Triggers include any mention of "payment", "pay", "checkout", "charge", "card", "credit card", "tarjeta", "pago", "cobrar", "payment method", "método de pago", "gateway", "pasarela", "Wompi", "PayU", "MercadoPago", "Stripe", "tokenize", "PCI", "transaction", "transacción", "refund", "reembolso", "idempotency", "rental cost", "billing". Also triggers when handling payment errors, retry logic, payment confirmation screens, adding/removing payment methods, deep links from payment gateways, or any flow where money changes hands. This is the MOST CRITICAL skill in the project — payment bugs are not just bugs, they are incidents. Use this skill even if the user asks for something that seems simple like "show the payment status" — payment code in MOLTECH must follow this skill without exception.
---

# MOLTECH — Payment Flow Standard

This skill defines how to handle payments in the MOLTECH mobile app. Payments are the most security-critical and business-critical part of the app. Bugs here are not bugs — they are incidents.

**Read this entire skill before writing any payment-related code.**

## Project context

- **Business model:** Hourly rental of power banks. User pays per rental (no subscriptions in MVP).
- **Payment gateway:** TBD. Patterns here are gateway-agnostic. Specific SDK integration is added when the gateway is chosen.
- **Compliance:** Habeas Data (Ley 1581 Colombia). PCI-DSS compliance is the gateway's responsibility — MOLTECH does NOT process card data directly.
- **Currency:** COP by default. Stored as `string` for precision (use `decimal.js` for math).

## The single most important rule

**MOLTECH NEVER captures, stores, transmits, or processes:**

- Full card numbers (PAN).
- CVV / CVC.
- Card PIN.
- Track data / magnetic stripe.
- Bank account numbers for direct debit (beyond gateway-controlled flows).

**ALL capture of these data happens inside the payment gateway's SDK or hosted checkout.** What MOLTECH receives back is a **token** — an opaque reference issued by the gateway.

If you find yourself thinking "let me just store the card number temporarily to..." STOP. The answer is no. There is no valid reason to handle PAN/CVV in our code.

## What MOLTECH CAN store and transmit

- **Gateway token** (`tokenPasarela`) — opaque reference issued by the gateway.
- **Last 4 digits** of card — public by convention, used for UI ("card ending in 4242").
- **Card brand** (Visa, Mastercard, etc.) — public.
- **Expiration month/year** — sensitive but allowed as reference.
- **Cardholder name** — sensitive but allowed.
- **Transaction IDs / merchant IDs** — for reconciliation and audit.

## Payment lifecycle in MOLTECH

```
1. User selects power bank / station
2. User picks payment method (already tokenized previously)
3. App generates IDEMPOTENCY KEY (UUID v4)
4. App calls POST /rentals with rental data + payment_method_id + idempotency_key
5. Backend creates rental + initiates charge with gateway
6. Gateway responds: approved / declined / pending
7. Backend persists payment record (table `pagos`)
8. App polls or receives push to update UI
9. Rental is active or aborted depending on payment result
```

### Why idempotency keys are mandatory

If the user taps "Confirm rental" and the network drops between request and response, the app might retry. Without idempotency, the user gets charged twice. With idempotency:

- Backend deduplicates by `(user_id, idempotency_key)` for 24h.
- Same key + same payload → returns the original result.
- Same key + different payload → backend returns error (key collision).

**Generate the key with `expo-crypto`'s `Crypto.randomUUID()` BEFORE calling the mutation.** Don't generate inside the API function — that defeats the purpose if the API function is retried.

## Adding a payment method (tokenization)

This is the only flow where the user enters card data. The flow:

```
1. User taps "Add payment method"
2. App opens GATEWAY'S UI (SDK native screen or WebView with their checkout)
3. User enters card data INSIDE the gateway's UI (NOT our UI)
4. Gateway tokenizes and returns: token, last4, brand, expMonth, expYear, name
5. App calls POST /payment-methods with that data (NEVER the PAN/CVV)
6. Backend persists in `metodos_pago` table
7. UI shows "Card ending in 4242 added"
```

**Never** create a custom card form in MOLTECH UI. Always use the gateway's component.

**Never** store gateway responses verbatim in logs or analytics — they may contain sensitive metadata depending on the gateway.

## Mandatory rules for payment code

### Always

- [ ] Use `expo-crypto`'s `randomUUID()` for idempotency keys.
- [ ] Generate idempotency key in the mutation hook (not in the API function).
- [ ] Validate payment-related responses with strict Zod schemas.
- [ ] Handle ALL payment states: `pendiente`, `aprobado`, `rechazado`, `reembolsado`, `error`.
- [ ] Show clear feedback to the user for every state.
- [ ] Require biometric confirmation before initiating a charge IF biometric is enabled by the user.
- [ ] Show the exact amount being charged BEFORE the user confirms.
- [ ] Re-fetch payment status from backend after confirmation — never trust SDK response alone.
- [ ] Log payment events with PII scrubbing (no card data, no email, only IDs).

### Never

- [ ] Custom UI for card capture (use gateway SDK only).
- [ ] Store PAN, CVV, full card data in any state, store, or storage.
- [ ] Send PAN to MOLTECH backend.
- [ ] Confirm a charge based only on SDK callback (must verify with backend).
- [ ] Allow the same idempotency key to be used by two different mutations.
- [ ] Skip biometric prompt when biometric is enabled.
- [ ] Log gateway response objects directly (might contain sensitive data).
- [ ] Cache payment results aggressively — always refetch on confirmation screens.
- [ ] Allow rental flow to proceed if payment is `pendiente` or `error` (only `aprobado`).

## Standard mutation pattern

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';

import { rentalsApi } from '@/api/endpoints/rentals.api';
import { biometricService } from '@/services/biometric.service';
import { authStore } from '@/stores/auth.store';
import { logger } from '@/utils/logger';
import { queryKeys } from '@/queries/query-keys';

import type { CreateRentalInput } from '@/validators/rental.schema';

export function useCreateRental() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateRentalInput) => {
      // 1. Biometric gate if enabled
      const { biometricEnabled } = authStore.getState();
      if (biometricEnabled) {
        const ok = await biometricService.authenticate({
          reason: 'Confirma tu pago',
        });
        if (!ok) {
          throw new Error('BIOMETRIC_CANCELLED');
        }
      }

      // 2. Generate idempotency key
      const idempotencyKey = Crypto.randomUUID();
      logger.info('Creating rental', { stationId: input.estacionId, idempotencyKey });

      // 3. Call API
      return rentalsApi.create(input, idempotencyKey);
    },
    onSuccess: (data) => {
      logger.info('Rental created', { rentalId: data.rental.id, paymentStatus: data.payment.estado });
      queryClient.invalidateQueries({ queryKey: queryKeys.rentals.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.stations.all });
    },
    onError: (error) => {
      logger.error('Rental creation failed', { error });
    },
  });
}
```

## Standard handling on the screen

```typescript
import { useCreateRental } from '@/queries/rentals.queries';
import { ApiError } from '@/api/errors';

export function ConfirmRentalScreen() {
  const { mutateAsync, isPending } = useCreateRental();
  const { t } = useTranslation();

  const handleConfirm = async () => {
    try {
      const result = await mutateAsync(rentalInput);

      switch (result.payment.estado) {
        case 'aprobado':
          router.replace('/rental/active');
          break;
        case 'pendiente':
          // Don't proceed yet — go to a polling screen
          router.replace({ pathname: '/payment/pending', params: { paymentId: result.payment.id } });
          break;
        case 'rechazado':
          router.replace({ pathname: '/payment/declined', params: { reason: result.payment.mensajePasarela } });
          break;
        default:
          throw new Error(`Unexpected payment state: ${result.payment.estado}`);
      }
    } catch (error) {
      if (error instanceof Error && error.message === 'BIOMETRIC_CANCELLED') {
        return; // User cancelled, no toast needed
      }
      if (error instanceof ApiError) {
        switch (error.code) {
          case 'PAYMENT_DECLINED':
            showToast(t('payment.errors.declined'));
            return;
          case 'PAYMENT_METHOD_INVALID':
            showToast(t('payment.errors.methodInvalid'));
            return;
          case 'STATION_OFFLINE':
          case 'POWER_BANK_UNAVAILABLE':
            showToast(t('rental.errors.unavailable'));
            return;
        }
      }
      // Unknown
      Sentry.captureException(error);
      showToast(t('common.errors.unexpected'));
    }
  };

  return (
    <Screen>
      <Text>{t('rental.confirm.title')}</Text>
      <Text>{formatCurrency(rentalInput.costoEstimado)}</Text>
      <Button
        label={t('rental.confirm.cta')}
        onPress={handleConfirm}
        loading={isPending}
      />
    </Screen>
  );
}
```

## Handling pending payments

If a payment returns `pendiente`, the gateway is processing async. The app must:

1. Navigate to a "pending" screen with a spinner.
2. Poll `GET /payments/{id}` every 3 seconds.
3. Stop polling after the payment moves to a final state (`aprobado` / `rechazado` / `error`) OR after 60 seconds.
4. If timeout: show "Estamos confirmando tu pago. Te avisaremos por notificación."
5. Backend push notification updates the user when the gateway responds.

## Deep link return from gateway (if redirect-based)

If the chosen gateway uses redirect (not native SDK):

- Scheme: `moltech://payment/result?ref=<paymentId>&status=<state>`.
- ALWAYS validate `ref` against the payment ID the app initiated. If mismatch, ignore.
- ALWAYS re-fetch payment status from backend. Do not trust the URL `status` parameter — it can be tampered with.

```typescript
// app/payment/result.tsx
export default function PaymentResultScreen() {
  const { ref } = useLocalSearchParams<{ ref: string }>();
  const initiatedPaymentId = paymentFlowStore.getState().pendingPaymentId;

  if (!ref || ref !== initiatedPaymentId) {
    Sentry.captureMessage('Payment deep link ref mismatch', {
      extra: { received: ref, expected: initiatedPaymentId },
    });
    router.replace('/');
    return null;
  }

  // Refetch from backend to confirm
  const { data: payment } = usePayment(ref);
  // ... handle states
}
```

## Retry behavior

Failed payments can be retried:

- `POST /payments/{id}/retry` — backend reuses idempotency key internally.
- Limit: max 3 retries per payment per hour (enforced by backend).
- UI must show retry count and disable button after limit.
- Retries that fail with `PAYMENT_DECLINED` should NOT be auto-retried — the user must explicitly tap retry.

## Refunds

- App does NOT initiate refunds. Refunds are backend-driven (admin panel or business rule).
- App displays refund status when a payment record has `concepto: 'reembolso'`.
- User-facing copy: "Reembolso procesado. Verás el monto en 5-10 días hábiles."

## Logging payments

Use the project's `logger` with these patterns:

```typescript
// ✅ Good
logger.info('Payment initiated', {
  rentalId: rental.id,
  paymentId: payment.id,
  amount: payment.monto,
  currency: payment.moneda,
});

// ❌ Bad — leaks sensitive data
logger.info('Payment initiated', {
  user: currentUser, // contains email, phone
  card: paymentMethod, // contains tokens, may contain more
  gatewayResponse: rawResponse, // unknown contents
});
```

PII scrubbing is automatic via the logger wrapper, but DON'T rely on it as the only defense — keep logs minimal.

## Hard prohibitions

These will cause IMMEDIATE PR rejection (not just code review feedback):

- Any code that captures, transmits, or stores PAN, CVV, or full card data.
- Custom UI for card data entry.
- Logging gateway responses verbatim.
- Skipping idempotency keys on charge mutations.
- Trusting SDK callbacks without backend verification.
- Allowing rental flow to start when payment is not `aprobado`.
- Skipping biometric prompt when enabled.
- Hardcoded payment amounts.
- Currency conversion in client (always trust backend amounts).

## When the gateway is finally chosen

Update this skill with:

- Specific SDK package name and import.
- Specific tokenization API.
- Specific response shape expected.
- Specific error codes and their mapping to MOLTECH error codes.
- Domains to add to certificate pinning allowlist.
- Webhook contract reference.

DO NOT update payment business logic — only the gateway-specific integration layer.

## Checklist when writing payment code

- [ ] Read this skill from top to bottom.
- [ ] Confirmed: NOT capturing PAN/CVV anywhere.
- [ ] Confirmed: using gateway SDK for card capture.
- [ ] Idempotency key generated correctly.
- [ ] All payment states handled (`pendiente`, `aprobado`, `rechazado`, `reembolsado`, `error`).
- [ ] Biometric gate if enabled.
- [ ] Amount visible to user before confirmation.
- [ ] Backend verification, not just SDK callback trust.
- [ ] Logs scrubbed of PII.
- [ ] Error mapping from `ApiError.code` to user-facing messages.
- [ ] Test cases include: success, declined, network failure mid-charge, timeout, retry.

## Related documents

- `SECURITY.md` (section 6) — Payment security rules.
- `API_CONTRACT.md` (section 7.6) — Payment endpoints contract.
- `ARCHITECTURE.md` — Layered architecture (payments live in `services/payment.service.ts`).
- `moltech-api-integration` skill — How to wire up endpoints.
