/**
 * Module augmentation for Axios internal types.
 *
 * Adds custom config properties used by our interceptors.
 * Reference: docs/API_CONTRACT.md sec 19 (refresh flow).
 */

import 'axios';

declare module 'axios' {
  export interface InternalAxiosRequestConfig {
    /**
     * Marker set by the refresh interceptor to prevent infinite retry loops.
     * If true, the response interceptor will not attempt another refresh
     * for this request.
     */
    _retryAttempted?: boolean;
  }
}

// Required for TypeScript to treat this as a module
export {};
