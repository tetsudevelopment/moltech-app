import { QueryClientProvider } from '@tanstack/react-query';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { setAuthFailureHandler } from '@/api/client';
import { useAppFonts } from '@/hooks/ui/useAppFonts';
import { useTheme } from '@/hooks/ui/useTheme';
import { useStoredSession } from '@/queries/auth.queries';
import { queryClient } from '@/queries/query-client';

// Side-effect import: initializes i18next synchronously with bundled
// JSON resources before any component renders. The accompanying types
// module augments i18next with our resource shape for typed t() keys.
import '@/i18n';
import '@/i18n/types';

// Side-effect import: configures the Google Sign-In SDK at boot using the
// EXPO_PUBLIC_GOOGLE_* env vars. Must run before any screen tries to call
// GoogleSignin.signIn().
import '@/services/google-auth';

// Bootstrap MSW only when explicitly opted-in via EXPO_PUBLIC_USE_MSW=true
// AND in development. By default — even in dev — MSW is OFF so the app
// talks to the real backend. The require() pattern (instead of top-level
// import) ensures the entire mocks module + dependencies are excluded
// from production bundles via Metro tree-shaking.
if (__DEV__ && process.env.EXPO_PUBLIC_USE_MSW === 'true') {
  // Polyfill globalThis.MessageEvent for MSW.
  //
  // MSW v2 internally uses `new MessageEvent(...)` in its experimental
  // handlers-controller path (loaded transitively by setupServer). Hermes
  // does not expose MessageEvent as a global, but React Native ships its
  // own implementation at react-native/src/private/webapis/html/events/MessageEvent.
  // We expose RN's class as globalThis.MessageEvent to satisfy MSW's
  // contract.
  //
  // This polyfill is dev-only (inside __DEV__). MSW is excluded from
  // production bundles via Metro tree-shaking + the __DEV__ guard.
  if (typeof globalThis.MessageEvent === 'undefined') {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const RNMessageEventModule = require('react-native/src/private/webapis/html/events/MessageEvent');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).MessageEvent = RNMessageEventModule.default;
  }

  // Polyfill globalThis.BroadcastChannel for @mswjs/data.
  //
  // @mswjs/data uses BroadcastChannel to sync the in-memory DB across
  // browser tabs. React Native does not have tabs, so we never need
  // actual cross-context messaging. A no-op stub satisfies the contract
  // without functional impact: there is only one app instance per
  // device.
  //
  // This polyfill is dev-only (inside __DEV__). Excluded from production
  // bundles via Metro tree-shaking + the __DEV__ guard.
  if (typeof globalThis.BroadcastChannel === 'undefined') {
    class BroadcastChannelStub {
      name: string;

      onmessage: ((event: unknown) => void) | null = null;

      onmessageerror: ((event: unknown) => void) | null = null;

      constructor(name: string) {
        this.name = name;
      }

      postMessage(_message: unknown): void {
        // no-op: no other instances to receive
      }

      close(): void {
        // no-op
      }

      addEventListener(_type: string, _listener: unknown): void {
        // no-op
      }

      removeEventListener(_type: string, _listener: unknown): void {
        // no-op
      }

      dispatchEvent(_event: unknown): boolean {
        return false;
      }
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).BroadcastChannel = BroadcastChannelStub;
  }

  // Polyfill globalThis.EventTarget for @mswjs/data.
  //
  // @mswjs/data uses EventTarget for its internal event system. Hermes
  // does not expose EventTarget as a global, but React Native ships
  // event-target-shim transitively which provides the implementation.
  //
  // Note: event-target-shim@5 does not export an `Event` constructor
  // (only a TypeScript interface), so we cannot polyfill globalThis.Event
  // from this module. If a downstream consumer needs `Event`, that will
  // surface as a separate runtime error and require a different shim.
  //
  // This polyfill is dev-only (inside __DEV__).
  if (typeof globalThis.EventTarget === 'undefined') {
    // event-target-shim is a transitive dep of react-native (ships in
    // every install), used here only for the dev-only polyfill below.
    // We deliberately do not promote it to a direct dependency to keep
    // the production dep surface minimal.
    // eslint-disable-next-line @typescript-eslint/no-require-imports, import-x/no-extraneous-dependencies
    const EventTargetShim = require('event-target-shim');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).EventTarget = EventTargetShim.EventTarget;
  }

  // Polyfill globalThis.XMLHttpRequestUpload for MSW XHR interceptor.
  //
  // MSW's XMLHttpRequestInterceptor references XMLHttpRequestUpload
  // (the API for tracking upload progress events). Hermes does not
  // expose this class as a global, and React Native does not export
  // it either: RN's own XMLHttpRequest.js uses an inline, private
  // XMLHttpRequestEventTarget class for the `upload` field that is
  // never exposed to consumers.
  //
  // We provide a minimal stub: an EventTarget subclass that satisfies
  // the contract but never emits events. MSW only references this for
  // upload-progress tracking, which we do not exercise in the mocked
  // flows (auth, etc.). If a future flow needs real upload progress,
  // this stub will need to be replaced with a real implementation.
  //
  // This polyfill is dev-only (inside __DEV__).
  if (typeof globalThis.XMLHttpRequestUpload === 'undefined') {
    class XMLHttpRequestUploadStub extends globalThis.EventTarget {
      onloadstart: ((event: unknown) => void) | null = null;

      onprogress: ((event: unknown) => void) | null = null;

      onabort: ((event: unknown) => void) | null = null;

      onerror: ((event: unknown) => void) | null = null;

      onload: ((event: unknown) => void) | null = null;

      ontimeout: ((event: unknown) => void) | null = null;

      onloadend: ((event: unknown) => void) | null = null;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).XMLHttpRequestUpload = XMLHttpRequestUploadStub;
  }

  // Patch XMLHttpRequest.prototype.getAllResponseHeaders for MSW compat.
  //
  // The web spec for getAllResponseHeaders() guarantees a string return:
  // empty string ("") when there are no headers, never null. React Native's
  // XMLHttpRequest implementation (Libraries/Network/XMLHttpRequest.js:472)
  // returns null when this.responseHeaders is unset, with an incorrect
  // comment claiming the spec requires null. This breaks MSW's
  // @mswjs/interceptors, which calls split() on the returned string and
  // crashes with "Cannot read property 'split' of null".
  //
  // We patch the prototype so the method always returns a string, matching
  // the real spec. The patch lives on the prototype, so every XHR instance
  // (Axios, MSW, anything else) inherits it automatically.
  //
  // Dev-only (inside __DEV__).
  const xhrPrototype = (globalThis as { XMLHttpRequest?: { prototype: XMLHttpRequest } })
    .XMLHttpRequest?.prototype;
  if (xhrPrototype && typeof xhrPrototype.getAllResponseHeaders === 'function') {
    const originalGetAllResponseHeaders = xhrPrototype.getAllResponseHeaders;
    xhrPrototype.getAllResponseHeaders = function patchedGetAllResponseHeaders() {
      const result = originalGetAllResponseHeaders.call(this);
      return result ?? '';
    };
  }

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@/mocks/init');
}

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync().catch(() => {
  /* ignore — sometimes already hidden */
});

export default function RootLayout() {
  const { fontsLoaded, fontError } = useAppFonts();
  const theme = useTheme();

  useEffect(() => {
    // Wire the auth-failure callback the refresh interceptor calls when
    // refresh fails permanently. We clear the Query cache so any view
    // depending on session data drops to its empty state. Navigation to
    // the login screen will be wired in the auth-flow block; for now we
    // log a warning so the failure is visible during development.
    setAuthFailureHandler(() => {
      queryClient.clear();
      console.warn('[auth] Refresh failed — session cleared. TODO: navigate to login.');
    });
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {
        /* ignore */
      });
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    // Splash still showing
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <RootNavigator />
    </QueryClientProvider>
  );
}

// Routes that should be reachable without an active session. Useful
// for legal screens, public FAQ, marketing pages, etc. Add new public
// route segments here as the app grows — the auth guard below checks
// against this set before redirecting unauthenticated users to login.
const PUBLIC_ROUTES = new Set<string>(['politica-privacidad']);

// Auth gating: redirects between the (auth) group and the authenticated app
// based on the persisted session. Lives inside QueryClientProvider so it can
// consume useStoredSession.
function RootNavigator() {
  const segments = useSegments();
  const router = useRouter();
  const session = useStoredSession();

  useEffect(() => {
    // Wait for the first session-resolution before deciding where to send
    // the user. Subsequent refetches are non-blocking.
    if (session.isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const isPublicRoute = PUBLIC_ROUTES.has(segments[0] ?? '');
    const hasSession = Boolean(session.data);

    if (!hasSession && !inAuthGroup && !isPublicRoute) {
      router.replace('/(auth)/login');
    } else if (hasSession && inAuthGroup) {
      router.replace('/(tabs)/escanear');
    }
  }, [session.data, session.isLoading, segments, router]);

  return <Stack screenOptions={{ headerShown: false }} />;
}
