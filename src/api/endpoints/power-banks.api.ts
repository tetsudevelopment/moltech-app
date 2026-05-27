import { apiClient } from '@/api/client';
import {
  AvailablePowerBankListSchema,
  type AvailablePowerBank,
} from '@/validators/power-bank.schema';

/**
 * Power banks API endpoints.
 *
 * Reference: Slice A backend endpoint GET /stations/:id/power-banks.
 *
 * Returns available power banks for a given station. The response interceptor
 * unwraps the envelope and camelCases the inner data before Zod parsing.
 *
 * Requires a valid JWT (handled by the apiClient auth interceptor).
 */

export const powerBanksApi = {
  /**
   * Fetches available power banks for a station.
   * Returns an empty array if the station has no available power banks.
   * Throws ApiError with httpStatus 404 if the station does not exist.
   */
  async getAvailableForStation(stationId: string): Promise<AvailablePowerBank[]> {
    const response = await apiClient.get(`/stations/${stationId}/power-banks`);
    return AvailablePowerBankListSchema.parse(response.data);
  },
};
