import { setupServer } from 'msw/native';

import { seedDefaultUsers } from '@/mocks/factories/user.factory';
import { allHandlers } from '@/mocks/handlers/index';

/**
 * MSW server initialization for React Native.
 *
 * Reference: docs/API_CONTRACT.md sec 12.
 *
 * This module has SIDE EFFECTS on import: it starts the MSW server and
 * seeds default mock users. Import only when mocking is desired
 * (typically in __DEV__ from the app root).
 *
 * The server intercepts global fetch and XMLHttpRequest. axios in RN
 * uses XHR, so all apiClient calls will be intercepted.
 */

const server = setupServer(...allHandlers);

server.listen({
  onUnhandledRequest: 'warn',
});

seedDefaultUsers();

console.warn('[MSW] Mock server started with', allHandlers.length, 'handlers');

export { server };
