import { useQuery } from '@tanstack/react-query';

import { stationsApi } from '@/api/endpoints/stations.api';
import { queryKeys } from '@/queries/query-keys';

import type { StationFilters } from '@/api/endpoints/stations.api';

/**
 * Stations query hooks.
 *
 * useStations: fetches the full list of stations (up to 100, one page).
 * Used by the map screen to render markers and the bottom sheet info panel.
 *
 * staleTime: 5 min — station availability changes, but not faster than this
 *   on the map view. A background refetch will still run on window focus.
 * gcTime: 10 min — keep the data in memory long enough for a re-mount
 *   without triggering a full reload.
 */

export function useStations(filters?: StationFilters) {
  return useQuery({
    queryKey: queryKeys.stations.list(filters),
    queryFn: () => stationsApi.list(filters),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}
