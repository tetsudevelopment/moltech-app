import { createMMKV } from 'react-native-mmkv';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { MOCK_RENTAL_HISTORY } from '@/data/rental-history';

import type { Rental } from '@/data/rental-history';

/**
 * Rental History Store
 *
 * Persistent list of completed/cancelled/active rentals.
 * Initially seeded with MOCK_RENTAL_HISTORY.
 *
 * When the user returns a powerbank (recibo-final flow), the active
 * rental is converted to a Rental and prepended to this list via
 * addRental(). The Historial de Alquiler screen reads from this store,
 * so the new entry appears at the top right after the return finishes.
 *
 * Persistence resilience: the rehydration step `migrate` returns the
 * seed when the persisted shape doesn't match (e.g. after a schema
 * migration like Bloque 31's rename from Spanish to English keys).
 * Without this, an upgrade on a device with old data would show the
 * legacy shape until the user reinstalls — or worse, crash on a
 * field access. We chose `migrate` over a try/catch because Zustand
 * runs JSON.parse outside our reach.
 */

interface RentalHistoryState {
  rentals: Rental[];
  addRental: (rental: Rental) => void;
  resetToSeed: () => void;
  getRentalById: (id: string) => Rental | undefined;
}

const STORE_VERSION = 4;

const storage = createMMKV({ id: 'rental-history-store' });

const mmkvJSONStorage = {
  getItem: (name: string): string | null => storage.getString(name) ?? null,
  setItem: (name: string, value: string): void => {
    storage.set(name, value);
  },
  removeItem: (name: string): void => {
    storage.remove(name);
  },
};

function isLegacyOrInvalidRental(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return true;
  const candidate = value as Record<string, unknown>;
  // The post-Bloque-31 shape requires `status` and `pickupStation`.
  // Legacy shape used `estado` + `estacion` (string). If either is
  // missing or shaped wrong, treat the whole list as stale.
  if (typeof candidate.status !== 'string') return true;
  if (typeof candidate.pickupStation !== 'object' || candidate.pickupStation === null) {
    return true;
  }
  return false;
}

export const useRentalHistoryStore = create<RentalHistoryState>()(
  persist(
    (set, get) => ({
      rentals: MOCK_RENTAL_HISTORY,
      addRental: (rental) =>
        set((state) => ({
          rentals: [rental, ...state.rentals],
        })),
      resetToSeed: () => set({ rentals: MOCK_RENTAL_HISTORY }),
      getRentalById: (id) => get().rentals.find((rental) => rental.id === id),
    }),
    {
      name: 'rental-history',
      storage: createJSONStorage(() => mmkvJSONStorage),
      version: STORE_VERSION,
      migrate: (persistedState, version) => {
        // v0/v1 → reseed: the Bloque 31 schema flip from Spanish keys
        // to English is too disruptive to map field-by-field for a
        // demo build.
        if (version < 2) {
          return { rentals: MOCK_RENTAL_HISTORY };
        }
        // v2 → v3: active rentals no longer live in this store
        // (single source of truth = useActiveRentalStore). Strip them
        // and keep everything else (including user-added completed
        // rentals from real sessions). If the persisted shape is
        // malformed for any reason, fall back to the seed.
        if (version < 3) {
          const candidate = persistedState as { rentals?: unknown[] } | null;
          if (!candidate || !Array.isArray(candidate.rentals)) {
            return { rentals: MOCK_RENTAL_HISTORY };
          }
          const survivors = candidate.rentals.filter((entry) => {
            if (typeof entry !== 'object' || entry === null) return false;
            const { status } = entry as Record<string, unknown>;
            return status === 'completed' || status === 'cancelled';
          });
          return { rentals: survivors as Rental[] };
        }
        // v3 → v4: the seed grew from 7 to 20 demo rentals (Bloque 36)
        // to exercise pagination. Existing persisted stores still hold
        // only the original 7 (or fewer + user-added completed rentals
        // from real sessions). For this demo build we reseed to the
        // fresh 20 so QA sees the full pagination set; user-finalized
        // rentals from earlier testing are dropped, which is acceptable
        // until a real backend replaces this seed.
        if (version < 4) {
          return { rentals: MOCK_RENTAL_HISTORY };
        }
        // Defensive: at the current version, if the rentals array is
        // malformed (corrupted MMKV) reseed to avoid crashes.
        const candidate = persistedState as { rentals?: unknown[] } | null;
        if (
          !candidate ||
          !Array.isArray(candidate.rentals) ||
          candidate.rentals.some(isLegacyOrInvalidRental)
        ) {
          return { rentals: MOCK_RENTAL_HISTORY };
        }
        return candidate;
      },
    },
  ),
);
