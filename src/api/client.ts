import axios, { type InternalAxiosRequestConfig } from 'axios';
import { Platform } from 'react-native';

import { env } from '@/config/env';
import { secureStorage } from '@/storage/secure.storage';
import { toSnakeCase } from '@/utils/case';

import { attachRefreshInterceptor } from './interceptors/refresh.interceptor';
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
  // Force JSON parsing of response body. Axios's default transformResponse
  // tries JSON.parse only when responseType is 'json' AND xhr returns a
  // string body. In the RN + MSW combination, this default chain breaks:
  // the body arrives as a raw string but isn't parsed automatically.
  // We provide an explicit transformResponse that:
  // 1. Passes through non-string bodies (already parsed objects).
  // 2. Returns null for empty bodies (HTTP 204 / no-content semantics).
  // 3. Tries JSON.parse on string bodies, falling back to the original
  //    string if parse fails (so error messages remain readable).
  transformResponse: [
    (data: unknown) => {
      if (typeof data !== 'string') return data;
      if (data.length === 0) return null;
      try {
        return JSON.parse(data) as unknown;
      } catch {
        return data;
      }
    },
  ],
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

  // Convert request body keys from camelCase (mobile + contract) to snake_case
  // (what the backend accepts). Symmetric to the response interceptor that
  // does the inverse on incoming payloads. Applied only when the body is a
  // plain object — FormData, Blob, ArrayBuffer, etc. pass through untouched.
  if (
    config.data !== null &&
    typeof config.data === 'object' &&
    !Array.isArray(config.data) &&
    !(config.data instanceof FormData) &&
    Object.getPrototypeOf(config.data) === Object.prototype
  ) {
    config.data = toSnakeCase(config.data);
  }

  return config;
});

// Attached in this specific order:
// 1. response interceptor first → executes LAST in error chain
//    (sees errors that refresh did NOT handle, normalizes them to ApiError)
// 2. refresh interceptor last → executes FIRST in error chain
//    (sees raw AxiosError with envelope, can decide to retry)
//
// onAuthFailure is set later by the app root via setAuthFailureHandler.
attachResponseInterceptor(apiClient);

let onAuthFailureHandler: () => void | Promise<void> = () => {
  // Default no-op. Replace via setAuthFailureHandler from app root.
};

export function setAuthFailureHandler(handler: () => void | Promise<void>): void {
  onAuthFailureHandler = handler;
}

attachRefreshInterceptor(apiClient, {
  onAuthFailure: () => onAuthFailureHandler(),
});
