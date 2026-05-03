const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

/**
 * Custom resolver for @mswjs/interceptors:
 *
 * @mswjs/interceptors's package.json exports field declares 'browser',
 * 'require', 'import', and 'default' conditions but does NOT declare
 * 'react-native' or 'node' for all subpaths. Without this override,
 * Metro under Expo SDK 54 picks the browser build (ES2022 static class
 * blocks) for sub-paths like @mswjs/interceptors/fetch and
 * @mswjs/interceptors/XMLHttpRequest.
 *
 * We force conditions ['node', 'require', 'react-native'] AND clear
 * unstable_conditionsByPlatform (which Expo populates with 'browser' for
 * web targets but leaks into native bundles in some pipelines).
 *
 * Note: the WebSocket sub-path (@mswjs/interceptors/WebSocket) has NO
 * node build — all conditions point to lib/browser/. That subpath still
 * requires @babel/plugin-transform-class-static-block (configured in
 * babel.config.js).
 *
 * Reference:
 * - https://metrobundler.dev/docs/package-exports/
 * - https://github.com/expo/expo/discussions/36551
 */
const originalResolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleImport, platform) => {
  // Stub @mswjs/interceptors/WebSocket: original references browser globals
  // (MessageEvent, WebSocket, EventSource) that Hermes does not implement.
  // We stub it because MOLTECH only mocks HTTP/XHR, not WebSockets.
  if (
    moduleImport === '@mswjs/interceptors/WebSocket' ||
    moduleImport.startsWith('@mswjs/interceptors/WebSocket/')
  ) {
    return context.resolveRequest(
      context,
      require.resolve('./src/mocks/_internal/websocket-stub.js'),
      platform,
    );
  }

  if (moduleImport === '@mswjs/interceptors' || moduleImport.startsWith('@mswjs/interceptors/')) {
    return context.resolveRequest(
      {
        ...context,
        unstable_conditionNames: ['node', 'require', 'react-native'],
        unstable_conditionsByPlatform: {},
      },
      moduleImport,
      platform,
    );
  }

  if (typeof originalResolveRequest === 'function') {
    return originalResolveRequest(context, moduleImport, platform);
  }
  return context.resolveRequest(context, moduleImport, platform);
};

module.exports = config;
