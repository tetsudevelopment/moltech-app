import { createMMKV } from 'react-native-mmkv';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { MOCK_RENTAL_HISTORY } from '@/data/rental-history';

import type { Rental } from '@/data/rental-history';

/**
 * Rental History Store
 *
 * Persistent list of completed/cancelled rentals.
 * Initially seeded with MOCK_RENTAL_HISTORY (5 mock rentals).
 *
 * When the user returns a powerbank (Bloque 23-E), the active rental is
 * converted to a Rental and prepended to this list via addRental(). The
 * Historial de Alquiler screen reads from this store, so the new entry
 * appears at the top right after the return finishes.
 */

interface RentalHistoryState {
  rentals: Rental[];
  addRental: (rental: Rental) => void;
  resetToSeed: () => void;
}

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

export const useRentalHistoryStore = create<RentalHistoryState>()(
  persist(
    (set) => ({
      rentals: MOCK_RENTAL_HISTORY,
      addRental: (rental) =>
        set((state) => ({
          rentals: [rental, ...state.rentals],
        })),
      resetToSeed: () => set({ rentals: MOCK_RENTAL_HISTORY }),
    }),
    {
      name: 'rental-history',
      storage: createJSONStorage(() => mmkvJSONStorage),
    },
  ),
);
