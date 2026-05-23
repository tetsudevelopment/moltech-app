import axios, { type AxiosError, type AxiosInstance, type AxiosResponse } from 'axios';

import { ApiError, ClientErrorCode } from '@/api/error';
import { toCamelCase } from '@/utils/case';
import { ApiErrorEnvelopeSchema } from '@/validators/common.schema';

/**
 * Response interceptor for the MOLTECH API client.
 *
 * Responsibilities:
 * 1. Unwrap the envelope { data, meta, error }: response.data becomes the
 *    inner `data` field so endpoint code can call Schema.parse(response.data)
 *    directly.
 * 2. Normalize all errors to ApiError instances with stable codes.
 *
 * NOTE: Refresh token rotation is implemented in Bloque 8-B in a separate
 * file. For now, 401 errors are converted to ApiError without retry logic.
 *
 * Reference: docs/API_CONTRACT.md sec 2.1 (envelope), sec 14 (error mapping),
 * docs/ARCHITECTURE.md sec 7 (data flow).
 */

interface ApiEnvelopeShape {
  data: unknown;
  meta: unknown;
  error: unknown;
}

function isEnvelopeShape(value: unknown): value is ApiEnvelopeShape {
  return typeof value === 'object' && value !== null && 'data' in value && 'error' in value;
}

function unwrapSuccess(response: AxiosResponse): AxiosResponse {
  const body: unknown = response.data;

  if (!isEnvelopeShape(body)) {
    throw new ApiError({
      code: ClientErrorCode.INVALID_RESPONSE,
      message: 'Server response did not match the expected envelope shape.',
      httpStatus: response.status,
    });
  }

  // Replace response.data with the inner `data` field, transformed from
  // snake_case (back convention) to camelCase (mobile + API contract). The
  // transform happens before Zod parsing so every endpoint validates with
  // its camelCase schema without per-call massaging.
  response.data = toCamelCase(body.data);
  return response;
}

function normalizeError(error: AxiosError | Error): never {
  // Network / timeout / cancellation
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      throw new ApiError({
        code: ClientErrorCode.TIMEOUT,
        message: 'Request timed out.',
        httpStatus: 0,
        isNetworkError: true,
      });
    }
    if (error.code === 'ERR_CANCELED') {
      throw new ApiError({
        code: ClientErrorCode.CANCELLED,
        message: 'Request was cancelled.',
        httpStatus: 0,
      });
    }
    if (error.response === undefined) {
      throw new ApiError({
        code: ClientErrorCode.NETWORK_ERROR,
        message: 'Network error: no response received.',
        httpStatus: 0,
        isNetworkError: true,
      });
    }

    // Backend responded with an HTTP error
    const httpStatus = error.response.status;
    const body: unknown = error.response.data;

    // Try to parse the envelope error
    if (typeof body === 'object' && body !== null && 'error' in body && body.error !== null) {
      const envelopeError = body.error;
      const parsed = ApiErrorEnvelopeSchema.safeParse(envelopeError);
      if (parsed.success) {
        throw new ApiError({
          code: parsed.data.code,
          message: parsed.data.message,
          httpStatus,
          details: parsed.data.details,
          requestId: parsed.data.requestId,
        });
      }
    }

    // HTTP error but no valid envelope
    throw new ApiError({
      code: ClientErrorCode.INVALID_RESPONSE,
      message: `Server returned HTTP ${httpStatus} without a valid error envelope.`,
      httpStatus,
    });
  }

  // Non-Axios error: re-wrap
  throw new ApiError({
    code: ClientErrorCode.NETWORK_ERROR,
    message: error.message || 'Unknown network error.',
    httpStatus: 0,
    isNetworkError: true,
  });
}

export function attachResponseInterceptor(client: AxiosInstance): void {
  client.interceptors.response.use(unwrapSuccess, (error: unknown) => {
    if (error instanceof ApiError) {
      // Already normalized — pass through
      return Promise.reject(error);
    }
    if (error instanceof Error) {
      try {
        normalizeError(error as AxiosError);
      } catch (apiError) {
        return Promise.reject(apiError);
      }
    }
    return Promise.reject(
      new ApiError({
        code: ClientErrorCode.NETWORK_ERROR,
        message: 'Unknown error.',
        httpStatus: 0,
        isNetworkError: true,
      }),
    );
  });
}
