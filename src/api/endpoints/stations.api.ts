import { apiClient } from '@/api/client';
import {
  PublicStationListSchema,
  type PublicStation,
  type StationStatus,
} from '@/validators/station.schema';

/**
 * Stations API endpoints.
 *
 * Reference: moltech_api StationsController.list (GET /stations).
 *
 * The response interceptor unwraps the envelope and camelCases the inner
 * `data` field before it reaches here — for paginated responses the
 * backend TransformInterceptor promotes the page array to data and moves
 * pagination info to meta. So response.data is already the camelCase
 * array of stations ready for Zod parsing.
 *
 * Requires a valid JWT (handled by the apiClient auth interceptor).
 */

export interface StationFilters {
  city?: string;
  status?: StationStatus;
}

export const stationsApi = {
  /**
   * Fetches up to 100 stations, optionally filtered by city or status.
   * page_size: 100 is sufficient for all current stations (~6).
   */
  async list(filters?: StationFilters): Promise<PublicStation[]> {
    const response = await apiClient.get('/stations', {
      params: { page_size: 100, ...filters },
    });
    return PublicStationListSchema.parse(response.data);
  },
};
