import { authHandlers } from '@/mocks/handlers/auth.handlers';

/**
 * Aggregator of all MSW handlers across domains.
 * Add new handler arrays here as new domains are mocked.
 */
export const allHandlers = [
  ...authHandlers,
  // ...stationsHandlers (future)
  // ...rentalsHandlers (future)
  // ...paymentsHandlers (future)
];
