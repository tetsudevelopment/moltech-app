import { createMMKV } from 'react-native-mmkv';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Active Rental Store
 *
 * Global state for the user's currently active powerbank rental.
 * Persisted to MMKV so it survives app cold starts.
 *
 * BUSINESS MODEL (must match backend when implemented):
 *
 * 1. NORMAL PHASE (0 → contractedHours):
 *    - User pays a fixed amount: contractedHours × tarifaPorHora.
 *    - UI shows countdown: time remaining until grace period.
 *    - No extra charges.
 *
 * 2. GRACE PERIOD (contractedHours → contractedHours + 15 min):
 *    - User has 15 minutes after contracted time to return without penalty.
 *    - UI shows "¡Estás en período de gracia!".
 *    - No extra charges.
 *
 * 3. OVERDUE PHASE (after grace):
 *    - Extra charges accumulate per minute at the same hourly rate
 *      (tarifaPorHora / 60 per minute).
 *    - UI shows "+ tiempo excedido" with accumulated extra cost.
 *    - At 24 hours total elapsed, full $200.000 COP penalty applies
 *      (NOT IMPLEMENTED in this block — only documented in the warning
 *      banner of the screen).
 *
 * Example: contractedHours=3, tarifaPorHora=$5.000
 *   - 0:00 → 2:59:59: countdown shown, fixedCost=$15.000.
 *   - 3:00:00 → 3:14:59: "Período de gracia", fixedCost=$15.000.
 *   - 3:15:00+: "Tiempo excedido", fixedCost=$15.000 + extra (~$83.33/min).
 */

const RATE_DIVISOR_MINUTES = 60;
const GRACE_PERIOD_MINUTES = 15;

export interface ActiveRental {
  rentalId: string;
  stationId: string;
  stationName: string;
  // Bloque 31 follow-up: capture full station details so recibo-final
  // can hand a complete RentalStation snapshot to the history. Older
  // persisted active rentals predating this change won't have these
  // fields; consumers should treat them as best-effort optional and
  // fall back gracefully (empty address, lat/lng=0).
  stationAddress?: string;
  stationLatitude?: number;
  stationLongitude?: number;
  powerbankId: string;
  powerbankCode: string;
  startedAt: number; // epoch ms
  contractedHours: number;
  tarifaPorHora: number; // COP
  fixedCost: number; // COP, paid upfront
}

interface ActiveRentalState {
  rental: ActiveRental | null;
  /**
   * Starts a rental from the REAL backend response.
   * Accepts the full ActiveRental including `rentalId` (from backend `id`)
   * and `startedAt` (from backend `startTime` via Date.parse).
   * Both fields are required — no auto-generation here.
   */
  startRental: (rental: ActiveRental) => void;
  endRental: () => void;
}

// Dedicated MMKV instance for this store. Other stores can create their own
// (or reuse this one if scoping is OK) — keeping per-store instances avoids
// key collisions if two stores ever want the same persist `name`.
// react-native-mmkv v3+ uses a factory function instead of a constructor.
const storage = createMMKV({ id: 'active-rental-store' });

const mmkvJSONStorage = {
  getItem: (name: string): string | null => storage.getString(name) ?? null,
  setItem: (name: string, value: string): void => {
    storage.set(name, value);
  },
  removeItem: (name: string): void => {
    storage.remove(name);
  },
};

export const useActiveRentalStore = create<ActiveRentalState>()(
  persist(
    (set) => ({
      rental: null,
      startRental: (rental) => set({ rental }),
      endRental: () => set({ rental: null }),
    }),
    {
      name: 'active-rental',
      storage: createJSONStorage(() => mmkvJSONStorage),
    },
  ),
);

/**
 * Compute the rental status given the active rental and current time.
 * Pure function — easy to test, easy to migrate to the backend later.
 */
export type RentalPhase = 'normal' | 'grace' | 'overdue';

export interface RentalStatus {
  phase: RentalPhase;
  elapsedSeconds: number;
  remainingSeconds: number; // in normal/grace: seconds until next phase. in overdue: 0.
  overdueMinutes: number; // 0 unless phase=overdue.
  extraCost: number; // COP. 0 unless phase=overdue.
  totalCost: number; // fixedCost + extraCost.
  expectedEndTime: number; // epoch ms when contracted period ends.
}

export function computeRentalStatus(
  rental: ActiveRental,
  nowMs: number = Date.now(),
): RentalStatus {
  const elapsedMs = nowMs - rental.startedAt;
  const elapsedSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const contractedSeconds = rental.contractedHours * 3600;
  const graceSeconds = GRACE_PERIOD_MINUTES * 60;
  const expectedEndTime = rental.startedAt + contractedSeconds * 1000;

  let phase: RentalPhase;
  let remainingSeconds = 0;
  let overdueMinutes = 0;
  let extraCost = 0;

  if (elapsedSeconds < contractedSeconds) {
    phase = 'normal';
    remainingSeconds = contractedSeconds - elapsedSeconds;
  } else if (elapsedSeconds < contractedSeconds + graceSeconds) {
    phase = 'grace';
    remainingSeconds = contractedSeconds + graceSeconds - elapsedSeconds;
  } else {
    phase = 'overdue';
    const overdueSecondsTotal = elapsedSeconds - contractedSeconds - graceSeconds;
    overdueMinutes = Math.floor(overdueSecondsTotal / 60);
    const ratePerMinute = rental.tarifaPorHora / RATE_DIVISOR_MINUTES;
    extraCost = Math.round(overdueMinutes * ratePerMinute);
  }

  return {
    phase,
    elapsedSeconds,
    remainingSeconds,
    overdueMinutes,
    extraCost,
    totalCost: rental.fixedCost + extraCost,
    expectedEndTime,
  };
}
