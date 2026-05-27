import { useQuery } from '@tanstack/react-query';

import { powerBanksApi } from '@/api/endpoints/power-banks.api';
import { queryKeys } from '@/queries/query-keys';

/**
 * Power banks query hooks.
 *
 * useAvailablePowerBanks: fetches available power banks for a station.
 * Used in the scan-qr-powerbank screen after the simulated scan completes
 * to pick a real power bank for the rental.
 *
 * staleTime: 30 s — availability can change quickly (concurrent rentals);
 *   a short stale time ensures the data is reasonably fresh at scan time.
 * gcTime: 2 min — short window; once the user moves past the scan screen
 *   this data is no longer needed.
 *
 * `enabled: stationId !== undefined` prevents the query from firing without
 * a valid station id.
 */

export function useAvailablePowerBanks(stationId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.powerBanks.availableForStation(stationId ?? ''),
    queryFn: () => powerBanksApi.getAvailableForStation(stationId ?? ''),
    enabled: stationId !== undefined && stationId.length > 0,
    staleTime: 30 * 1000,
    gcTime: 2 * 60 * 1000,
  });
}
