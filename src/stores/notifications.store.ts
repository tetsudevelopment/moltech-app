import { createMMKV } from 'react-native-mmkv';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { MOCK_NOTIFICATIONS } from '@/data/notifications';

import type { Notification } from '@/data/notifications';

/**
 * Notifications Store
 *
 * In-app inbox of system events (rental, payment, promo, system).
 * Initial state seeded from MOCK_NOTIFICATIONS — on first install
 * Zustand persist writes the seed to MMKV, and subsequent app starts
 * rehydrate from there so read/unread flags survive cold starts.
 *
 * Backend-replacement note: when the real notifications API arrives,
 * swap this store for a TanStack Query feed and remove the seed.
 * The shape of `Notification` matches what we'll receive over the
 * wire (camelCase, ISO timestamps).
 */

interface NotificationsState {
  notifications: Notification[];
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
}

const storage = createMMKV({ id: 'notifications-store' });

const mmkvJSONStorage = {
  getItem: (name: string): string | null => storage.getString(name) ?? null,
  setItem: (name: string, value: string): void => {
    storage.set(name, value);
  },
  removeItem: (name: string): void => {
    storage.remove(name);
  },
};

export const useNotificationsStore = create<NotificationsState>()(
  persist(
    (set) => ({
      notifications: MOCK_NOTIFICATIONS,
      markAsRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),
      markAllAsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => (n.read ? n : { ...n, read: true })),
        })),
    }),
    {
      name: 'notifications',
      storage: createJSONStorage(() => mmkvJSONStorage),
    },
  ),
);
