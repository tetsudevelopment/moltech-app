import { HttpResponse } from 'msw';

/**
 * MSW utility helpers to wrap responses in the API envelope shape
 * defined in docs/API_CONTRACT.md sec 2.1.
 *
 * All handlers should use these instead of building HttpResponse manually,
 * to guarantee envelope consistency.
 */

interface EnvelopeMeta {
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

/**
 * Wraps a successful response in the standard envelope.
 *
 * @example
 * return successEnvelope({ id: '...', name: '...' });
 * return successEnvelope([item1, item2], 200, { pagination: {...} });
 */
export function successEnvelope<T>(
  data: T,
  status = 200,
  meta: EnvelopeMeta | null = null,
): Response {
  return HttpResponse.json(
    {
      data,
      meta,
      error: null,
    },
    { status },
  );
}

/**
 * Wraps an error response in the standard envelope.
 *
 * @example
 * return errorEnvelope('INVALID_CREDENTIALS', 'Email o contraseña incorrectos.', 401);
 * return errorEnvelope('VALIDATION_ERROR', '...', 422, [{ field: 'email', issue: 'format' }]);
 */
export function errorEnvelope(
  code: string,
  message: string,
  status: number,
  details?: unknown,
): Response {
  return HttpResponse.json(
    {
      data: null,
      meta: null,
      error: {
        code,
        message,
        details,
        requestId: `req_mock_${Date.now()}`,
        timestamp: new Date().toISOString(),
      },
    },
    { status },
  );
}
