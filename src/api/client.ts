import axios, { type InternalAxiosRequestConfig } from 'axios';
import { Platform } from 'react-native';

import { env } from '@/config/env';
import { secureStorage } from '@/storage/secure.storage';

import { attachResponseInterceptor } from './interceptors/response.interceptor';

/**
 * Axios HTTP client for the MOLTECH API.
 *
 * Reference: docs/API_CONTRACT.md (overall contract), sec 5 (auth headers),
 * sec 13 (timeouts).
 *
 * Architecture:
 * - Request interceptor attaches auth + platform headers.
 * - Response interceptor unwraps the envelope and normalizes errors to ApiError.
 * - Retries are handled by TanStack Query (NOT here) per API_CONTRACT.md sec 13.3.
 */

const REQUEST_TIMEOUT_MS = 15000;

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  // Auth header (read from SecureStore on every request to stay in sync)
  const accessToken = await secureStorage.getAccessToken();
  if (accessToken !== null) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }

  // Platform headers (per API_CONTRACT.md sec 5.3)
  config.headers.set('X-Client-Version', env.appVersion);
  config.headers.set('X-Platform', Platform.OS);

  const deviceId = await secureStorage.getOrCreateDeviceId();
  config.headers.set('X-Device-Id', deviceId);

  return config;
});

attachResponseInterceptor(apiClient);
