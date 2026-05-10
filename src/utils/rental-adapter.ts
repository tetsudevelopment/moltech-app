import type { Rental } from '@/data/rental-history';
import type { ActiveRental } from '@/stores/active-rental.store';

/**
 * Converts an ActiveRental (the in-progress record kept in
 * useActiveRentalStore) to the Rental shape used by the history list
 * and the rental-detail screen. Pure function — easy to test and reuse
 * wherever the two stores need to be presented together.
 *
 * Field mappings worth noting:
 * - rentalId → id
 * - tarifaPorHora → hourlyRate (rename from Spanish to English)
 * - startedAt epoch ms → ISO string
 *
 * Lifecycle fields that don't exist yet for an active rental
 * (endedAt, hoursCharged, subtotal, total, paymentMethod,
 * returnStation, extraCharges, cancellationReason) are omitted; the
 * detail screen's ActiveLayout handles the missing values.
 */
export function activeRentalToRental(active: ActiveRental): Rental {
  return {
    id: active.rentalId,
    status: 'active',
    startedAt: new Date(active.startedAt).toISOString(),
    pickupStation: {
      id: active.stationId,
      name: active.stationName,
      address: active.stationAddress ?? '',
      latitude: active.stationLatitude ?? 0,
      longitude: active.stationLongitude ?? 0,
    },
    hourlyRate: active.tarifaPorHora,
  };
}
