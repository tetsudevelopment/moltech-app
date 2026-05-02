/**
 * Standardized error class for the API client.
 * All errors thrown from the client are instances of ApiError.
 *
 * Reference: docs/API_CONTRACT.md sec 19.
 */

interface ApiErrorParams {
  code: string;
  message: string;
  httpStatus: number;
  details?: unknown;
  requestId?: string | undefined;
  isNetworkError?: boolean;
}

export class ApiError extends Error {
  public readonly code: string;

  public readonly httpStatus: number;

  public readonly details?: unknown;

  public readonly requestId?: string | undefined;

  public readonly isNetworkError: boolean;

  constructor(params: ApiErrorParams) {
    super(params.message);
    this.name = 'ApiError';
    this.code = params.code;
    this.httpStatus = params.httpStatus;
    this.details = params.details;
    this.requestId = params.requestId;
    this.isNetworkError = params.isNetworkError ?? false;

    // Maintain proper prototype chain for instanceof checks
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

/**
 * Stable error codes for non-HTTP errors emitted by the client itself.
 * Backend-emitted codes are documented in API_CONTRACT.md sec 4.2.
 */
export const ClientErrorCode = {
  TIMEOUT: 'TIMEOUT',
  NETWORK_ERROR: 'NETWORK_ERROR',
  CANCELLED: 'CANCELLED',
  INVALID_RESPONSE: 'INVALID_RESPONSE',
} as const;

export type ClientErrorCodeValue = (typeof ClientErrorCode)[keyof typeof ClientErrorCode];
