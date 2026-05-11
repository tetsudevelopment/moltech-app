import { create } from 'zustand';

import { MOCK_PAYMENT_METHODS } from '@/data/payment-methods';

import type { PaymentMethod } from '@/data/payment-methods';

/**
 * Payments Store
 *
 * Centralizes the list of saved payment methods so multiple screens
 * (Tab Pagos, Editar Tarjeta, and future consumers) read and mutate
 * the same source of truth.
 *
 * No-persist: payments data lives in-memory only. Cards are sensitive
 * data (tokens, last4, expiry); persisting them in local MMKV is not
 * best-practice security. When the real backend exists, the server is
 * the source of truth. For demo, mocks reseed on cold start.
 *
 * Default-card invariant: at most one card has `esPredeterminada=true`
 * at any time. `setDefaultCard` enforces the exclusion by mapping all
 * cards (target → true, others → false). Passing `null` clears the
 * flag from every card, which is a valid state (no default).
 *
 * When a default card is deleted via `deleteCard`, NO replacement is
 * picked automatically — the list is left without a default and the
 * user can promote another one from the Edit Card screen.
 */

interface PaymentsState {
  cards: PaymentMethod[];
  getCardById: (id: string) => PaymentMethod | undefined;
  addCard: (card: PaymentMethod) => void;
  updateCard: (id: string, updates: Partial<PaymentMethod>) => void;
  deleteCard: (id: string) => void;
  setDefaultCard: (id: string | null) => void;
}

export const usePaymentsStore = create<PaymentsState>()((set, get) => ({
  cards: MOCK_PAYMENT_METHODS,
  getCardById: (id) => get().cards.find((c) => c.id === id),
  addCard: (card) =>
    set((state) => ({
      cards: [...state.cards, card],
    })),
  updateCard: (id, updates) =>
    set((state) => ({
      cards: state.cards.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    })),
  deleteCard: (id) =>
    set((state) => ({
      cards: state.cards.filter((c) => c.id !== id),
    })),
  setDefaultCard: (id) =>
    set((state) => ({
      cards: state.cards.map((c) => ({ ...c, esPredeterminada: c.id === id })),
    })),
}));
