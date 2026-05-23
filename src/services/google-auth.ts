import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';

/**
 * Module-level side-effect: configures the Google Sign-In SDK at app boot.
 * Imported by `app/_layout.tsx` so the configuration happens before any
 * screen tries to call `GoogleSignin.signIn()`.
 *
 * The IDs are EXPO_PUBLIC_ env vars — they're NOT secrets; they identify
 * the app to Google. iOS uses iosClientId, Android uses webClientId
 * (yes, really; that's how Google Sign-In's native module works on Android).
 *
 * If the env vars are missing in dev, we leave the SDK unconfigured rather
 * than crashing — the Google button on /login will throw a clear error when
 * tapped instead of silently doing nothing.
 */
const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

if (
  typeof webClientId === 'string' &&
  webClientId.length > 0 &&
  typeof iosClientId === 'string' &&
  iosClientId.length > 0
) {
  GoogleSignin.configure({
    webClientId,
    iosClientId,
    offlineAccess: false,
    // We do NOT request offline access — we only need the id_token to send to
    // our back. Server-side authcode + refresh from Google is a separate flow
    // that the back does NOT currently support.
  });
}

export { GoogleSignin, statusCodes };
