import { useRouter } from 'expo-router';
import { Bell } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/ui/useTheme';
import { useNotificationsStore } from '@/stores/notifications.store';

import type { Theme } from '@/theme';

const MAX_DISPLAY = 9;
const ICON_SIZE = 24;
const TOUCH_SIZE = 40;

/**
 * Header bell button used on every screen that exposes a notifications
 * entry point — the 4 tab roots (Inicio, Escanear, Pagos, Perfil) and
 * all tab sub-screens (perfil edit, payments edit, support, rentals,
 * receipts, password change, etc.). Reads unreadCount directly from
 * the notifications store and navigates to /notificaciones on press.
 */
export function NotificationBellButton() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation('notifications');
  const router = useRouter();

  const unreadCount = useNotificationsStore((s) => s.notifications.filter((n) => !n.read).length);

  const handlePress = () => {
    router.push('/(tabs)/notificaciones');
  };

  const badgeLabel = unreadCount > MAX_DISPLAY ? `${MAX_DISPLAY}+` : String(unreadCount);

  // Explicit 40x40 touch area on the Pressable itself: without it the
  // hit region collapses to the Bell SVG bounds (24x24) when the badge
  // is absent, making the unread=0 case feel unresponsive. iOS/Android
  // HIG also recommend ≥44/48dp as a minimum tap target.
  return (
    <Pressable
      onPress={handlePress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={t('title')}
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
    >
      <Bell size={ICON_SIZE} color={theme.colors.icon.default} />
      {unreadCount > 0 ? (
        <View style={styles.badge} accessibilityLabel={badgeLabel}>
          <Text style={styles.badgeText} numberOfLines={1}>
            {badgeLabel}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

function createStyles(theme: Theme) {
  // Badge sits relative to the Pressable, offset so it overlays the
  // top-right corner of the centered Bell glyph (TOUCH_SIZE/2 +
  // ICON_SIZE/2 = 32, minus the badge's own size ≈ 16 = ~16 from the
  // Pressable edge). Tweaked visually to match the previous inline
  // bell positioning.
  const badgeOffset = (TOUCH_SIZE - ICON_SIZE) / 2 - 6;
  return StyleSheet.create({
    button: {
      width: TOUCH_SIZE,
      height: TOUCH_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radii.full,
    },
    buttonPressed: {
      backgroundColor: theme.colors.bg.canvas,
    },
    badge: {
      position: 'absolute',
      top: badgeOffset,
      right: badgeOffset,
      minWidth: 16,
      height: 16,
      paddingHorizontal: 4,
      borderRadius: theme.radii.full,
      backgroundColor: theme.colors.bg.brand,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.colors.bg.surface,
    },
    badgeText: {
      ...theme.typography.label.sm,
      color: theme.colors.text.inverse,
      lineHeight: 14,
    },
  });
}
