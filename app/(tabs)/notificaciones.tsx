import { formatDistanceToNow, parseISO } from 'date-fns';
import { enUS, es } from 'date-fns/locale';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  BatteryCharging,
  BellOff,
  CheckCheck,
  CreditCard,
  Info,
  Tag,
} from 'lucide-react-native';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MoltechLogo } from '@/components/ui/MoltechLogo';
import { useTheme } from '@/hooks/ui/useTheme';
import { useAndroidBackHandler } from '@/hooks/useAndroidBackHandler';
import { useNotificationsStore } from '@/stores/notifications.store';

import type { Notification, NotificationType } from '@/data/notifications';
import type { Theme } from '@/theme';
import type { LucideIcon } from 'lucide-react-native';

const ICON_SIZE = 20;

interface IconConfig {
  icon: LucideIcon;
  colorKey: 'brand' | 'success' | 'error' | 'default';
}

const TYPE_ICON: Record<NotificationType, IconConfig> = {
  rental_started: { icon: BatteryCharging, colorKey: 'success' },
  rental_completed: { icon: BatteryCharging, colorKey: 'success' },
  rental_cancelled: { icon: BatteryCharging, colorKey: 'error' },
  payment_success: { icon: CreditCard, colorKey: 'success' },
  payment_card_added: { icon: CreditCard, colorKey: 'brand' },
  payment_failed: { icon: CreditCard, colorKey: 'error' },
  promo: { icon: Tag, colorKey: 'brand' },
  system: { icon: Info, colorKey: 'default' },
};

export default function NotificacionesScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const { t, i18n } = useTranslation('notifications');
  const router = useRouter();

  const notifications = useNotificationsStore((s) => s.notifications);
  const markAsRead = useNotificationsStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationsStore((s) => s.markAllAsRead);

  // notification.title/message hold i18n keys assembled in the data
  // layer (mock today, API tomorrow) so they can't be narrowed to the
  // static key union from i18next/types.ts. Cast the t() reference
  // once for these dynamic lookups; static keys keep type safety.
  const resolveDynamic = t as unknown as (
    key: string,
    options?: Record<string, string | number>,
  ) => string;

  const sorted = useMemo(
    () =>
      [...notifications].sort(
        (a, b) => parseISO(b.timestamp).getTime() - parseISO(a.timestamp).getTime(),
      ),
    [notifications],
  );

  const unreadCount = sorted.filter((n) => !n.read).length;
  const dateLocale = i18n.language.startsWith('es') ? es : enUS;

  const handleBack = useCallback(() => {
    router.push('/(tabs)');
  }, [router]);

  useAndroidBackHandler(handleBack);

  // Tap behavior per type. Always marks the notification as read
  // (so the inbox can be cleared even when there is nothing to open),
  // then deep-links when applicable. Promo and system entries don't
  // navigate — they're informational.
  const handleNotificationPress = (notification: Notification) => {
    markAsRead(notification.id);
    switch (notification.type) {
      case 'rental_started':
      case 'rental_completed':
      case 'rental_cancelled':
      case 'payment_success': {
        if (notification.relatedId === undefined) return;
        router.push({
          pathname: '/(tabs)/rental-detail',
          params: { id: notification.relatedId, from: 'inicio' },
        });
        return;
      }
      case 'payment_card_added':
      case 'payment_failed': {
        router.push('/(tabs)/pagos');
        return;
      }
      case 'promo':
      case 'system':
        return;
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={handleBack}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t('header.back')}
          style={styles.iconButton}
        >
          <ArrowLeft size={24} color={theme.colors.icon.default} />
        </Pressable>
        <View style={styles.logoBox}>
          <MoltechLogo width={120} height={36} />
        </View>
        {unreadCount > 0 ? (
          <Pressable
            onPress={markAllAsRead}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t('header.markAllRead')}
            style={({ pressed }) => [styles.markAllButton, pressed && styles.markAllPressed]}
          >
            <CheckCheck size={20} color={theme.colors.icon.brand} />
          </Pressable>
        ) : (
          <View style={styles.iconButton} />
        )}
      </View>

      <View style={styles.titleSection}>
        <Text style={styles.title}>{t('title')}</Text>
      </View>

      {sorted.length === 0 ? (
        <View style={styles.emptyContainer}>
          <BellOff size={64} color={theme.colors.icon.muted} strokeWidth={1.5} />
          <Text style={styles.emptyTitle}>{t('empty.title')}</Text>
          <Text style={styles.emptySubtitle}>{t('empty.subtitle')}</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {sorted.map((notification) => {
            const config = TYPE_ICON[notification.type];
            const Icon = config.icon;
            const iconColor =
              config.colorKey === 'brand'
                ? theme.colors.icon.brand
                : config.colorKey === 'success'
                  ? theme.colors.icon.success
                  : config.colorKey === 'error'
                    ? theme.colors.icon.error
                    : theme.colors.icon.default;
            const relativeTime = formatDistanceToNow(parseISO(notification.timestamp), {
              addSuffix: true,
              locale: dateLocale,
            });
            return (
              <Pressable
                key={notification.id}
                onPress={() => handleNotificationPress(notification)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.item,
                  !notification.read && styles.itemUnread,
                  pressed && styles.itemPressed,
                ]}
              >
                <View style={styles.iconBox}>
                  <Icon size={ICON_SIZE} color={iconColor} />
                </View>
                <View style={styles.itemBody}>
                  <View style={styles.itemTitleRow}>
                    <Text
                      style={[styles.itemTitle, !notification.read && styles.itemTitleUnread]}
                      numberOfLines={1}
                    >
                      {resolveDynamic(notification.title)}
                    </Text>
                    {!notification.read ? <View style={styles.unreadDot} /> : null}
                  </View>
                  <Text style={styles.itemMessage} numberOfLines={2}>
                    {resolveDynamic(notification.message, notification.messageParams)}
                  </Text>
                  <Text style={styles.itemTime}>{relativeTime}</Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.colors.bg.canvas },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[2],
      backgroundColor: theme.colors.bg.surface,
    },
    iconButton: { width: 40, alignItems: 'center' },
    logoBox: { flex: 1, alignItems: 'center' },
    markAllButton: {
      width: 40,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radii.md,
    },
    markAllPressed: { backgroundColor: theme.colors.bg.canvas },
    titleSection: {
      paddingHorizontal: theme.spacing[4],
      paddingTop: theme.spacing[4],
      paddingBottom: theme.spacing[3],
    },
    title: {
      ...theme.typography.heading.lg,
      color: theme.colors.text.primary,
    },
    list: {
      paddingHorizontal: theme.spacing[4],
      paddingBottom: theme.spacing[6],
      gap: theme.spacing[2],
    },
    item: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.spacing[3],
      padding: theme.spacing[3],
      borderRadius: theme.radii.lg,
      backgroundColor: theme.colors.bg.surface,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    itemUnread: {
      backgroundColor: theme.colors.bg.brandTint,
      borderColor: theme.colors.border.brand,
    },
    itemPressed: { opacity: 0.7 },
    iconBox: {
      width: 36,
      height: 36,
      borderRadius: theme.radii.full,
      backgroundColor: theme.colors.bg.canvas,
      alignItems: 'center',
      justifyContent: 'center',
    },
    itemBody: { flex: 1, gap: 2 },
    itemTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    itemTitle: {
      ...theme.typography.body.md,
      color: theme.colors.text.primary,
      flexShrink: 1,
    },
    itemTitleUnread: {
      ...theme.typographyVariants.bodyMdSemibold,
      color: theme.colors.text.primary,
    },
    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors.bg.brand,
    },
    itemMessage: {
      ...theme.typography.body.sm,
      color: theme.colors.text.secondary,
    },
    itemTime: {
      ...theme.typography.label.sm,
      color: theme.colors.text.muted,
      marginTop: theme.spacing[1],
    },
    emptyContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing[5],
      gap: theme.spacing[3],
    },
    emptyTitle: {
      ...theme.typography.heading.md,
      color: theme.colors.text.primary,
      textAlign: 'center',
      marginTop: theme.spacing[3],
    },
    emptySubtitle: {
      ...theme.typography.body.md,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
  });
}
