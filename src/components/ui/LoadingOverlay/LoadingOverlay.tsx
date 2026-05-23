import { useEffect } from 'react';
import { AccessibilityInfo, ActivityIndicator, BackHandler, StyleSheet, Text } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { useTheme } from '@/hooks/ui/useTheme';

import type { Theme } from '@/theme';

interface LoadingOverlayProps {
  visible: boolean;
  message: string;
  /**
   * Swallow the Android hardware back button while visible. Defaults to
   * true — overlays cover critical async work and should block accidental
   * cancellation. Set to false for non-blocking informational overlays.
   */
  blockBackButton?: boolean;
}

const FADE_DURATION_MS = 200;

/**
 * Full-screen loading overlay used during critical async flows where
 * the user must not be able to start another action (auth submits,
 * social logins, logout, etc.). Renders a centered card with a spinner
 * and a localized message over a translucent backdrop.
 *
 * Place as a sibling of the screen's SafeAreaView so the overlay covers
 * status bar and home indicator. Conditionally rendered: returns null
 * when not visible (Reanimated handles the fade-out before unmount).
 */
export function LoadingOverlay({ visible, message, blockBackButton = true }: LoadingOverlayProps) {
  const theme = useTheme();
  const styles = createStyles(theme);

  // Announce the message to screen readers when the overlay appears.
  // Without this the user has to move focus to the card to hear it.
  useEffect(() => {
    if (visible) {
      AccessibilityInfo.announceForAccessibility(message);
    }
  }, [visible, message]);

  // Swallow Android hardware back while the overlay is up so the user
  // cannot navigate away mid-mutation (which would orphan the network
  // request and trigger setState warnings on unmount). iOS gesture-back
  // is harder to suppress at this layer; the worst case there is a
  // benign warning.
  useEffect(() => {
    if (!visible || !blockBackButton) return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => {
      subscription.remove();
    };
  }, [visible, blockBackButton]);

  if (!visible) return null;

  return (
    <Animated.View
      style={styles.overlay}
      entering={FadeIn.duration(FADE_DURATION_MS)}
      exiting={FadeOut.duration(FADE_DURATION_MS)}
      pointerEvents="auto"
      accessibilityViewIsModal
    >
      <Animated.View style={styles.card} accessibilityRole="alert" accessibilityLiveRegion="polite">
        <ActivityIndicator size="large" color={theme.colors.text.brand} />
        <Text style={styles.message}>{message}</Text>
      </Animated.View>
    </Animated.View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    overlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: theme.colors.bg.overlay,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing[5],
      zIndex: 1000,
      elevation: 1000,
    },
    card: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: theme.radii.lg,
      paddingVertical: theme.spacing[6],
      paddingHorizontal: theme.spacing[6],
      minWidth: 200,
      alignItems: 'center',
      gap: theme.spacing[4],
      ...theme.shadows.lg,
    },
    message: {
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
      textAlign: 'center',
    },
  });
}
