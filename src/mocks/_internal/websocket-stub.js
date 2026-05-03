/**
 * Stub for @mswjs/interceptors/WebSocket.
 *
 * MOLTECH does not mock WebSockets (only HTTP/XHR for REST endpoints).
 * The original module references browser globals (MessageEvent, WebSocket,
 * EventSource) that Hermes does not implement, causing runtime errors.
 *
 * This stub provides a no-op WebSocketInterceptor compatible with the
 * shape MSW expects, but never actually intercepts anything. Since MSW's
 * setupServer in msw/native only attaches FetchInterceptor and
 * XMLHttpRequestInterceptor for HTTP, the WebSocket one is dead code in
 * our context.
 *
 * If MOLTECH ever needs to mock WebSocket connections (real-time station
 * updates, chat, etc.), remove this stub and add proper polyfills for
 * MessageEvent / WebSocket globals.
 */

class WebSocketInterceptor {
  constructor() {
    // no-op
  }

  apply() {
    // no-op
  }

  dispose() {
    // no-op
  }

  on() {
    return this;
  }

  once() {
    return this;
  }

  off() {
    return this;
  }

  removeAllListeners() {
    return this;
  }
}

WebSocketInterceptor.symbol = Symbol('websocket-stub');

module.exports = {
  WebSocketInterceptor,
  default: WebSocketInterceptor,
};
