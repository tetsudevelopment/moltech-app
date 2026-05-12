/**
 * Notification types and seed data.
 *
 * `title` and `message` are i18n keys within the `notifications`
 * namespace (e.g. "types.rental_started.title"). The screen resolves
 * them with t(...) at render time so the list stays translatable.
 *
 * `relatedId` references an entity in another store (rentalId, etc.)
 * and is used to deep-link the notification tap. The mock IDs below
 * point to real rentals in MOCK_RENTAL_HISTORY so the demo flow works
 * end-to-end.
 */

export type NotificationType =
  | 'rental_started'
  | 'rental_completed'
  | 'rental_cancelled'
  | 'payment_success'
  | 'payment_card_added'
  | 'payment_failed'
  | 'promo'
  | 'system';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  messageParams?: Record<string, string | number>;
  timestamp: string;
  read: boolean;
  relatedId?: string;
}

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

// Timestamps are computed at module load — frozen on first persist so
// subsequent app starts read the same values from MMKV. Acceptable for
// the demo; real notifications will come from the backend with their
// own server-side timestamps.
const NOW = Date.now();
const iso = (offsetMs: number): string => new Date(NOW - offsetMs).toISOString();

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'n-1',
    type: 'rental_started',
    title: 'types.rental_started.title',
    message: 'types.rental_started.message',
    messageParams: { stationName: 'Centro Andino' },
    timestamp: iso(25 * MINUTE_MS),
    read: false,
    relatedId: 'RNT-QR4567',
  },
  {
    id: 'n-2',
    type: 'payment_success',
    title: 'types.payment_success.title',
    message: 'types.payment_success.message',
    messageParams: { amount: '$5.000' },
    timestamp: iso(28 * MINUTE_MS),
    read: false,
    relatedId: 'RNT-QR4567',
  },
  {
    id: 'n-3',
    type: 'promo',
    title: 'types.promo.discount.title',
    message: 'types.promo.discount.message',
    timestamp: iso(2 * HOUR_MS),
    read: false,
  },
  {
    id: 'n-4',
    type: 'payment_card_added',
    title: 'types.payment_card_added.title',
    message: 'types.payment_card_added.message',
    messageParams: { last4: '4242' },
    timestamp: iso(5 * HOUR_MS),
    read: false,
  },
  {
    id: 'n-5',
    type: 'rental_completed',
    title: 'types.rental_completed.title',
    message: 'types.rental_completed.message',
    messageParams: { stationName: 'Gran Estación' },
    timestamp: iso(DAY_MS),
    read: true,
    relatedId: 'RNT-ST8901',
  },
  {
    id: 'n-6',
    type: 'payment_failed',
    title: 'types.payment_failed.title',
    message: 'types.payment_failed.message',
    timestamp: iso(DAY_MS + 4 * HOUR_MS),
    read: true,
  },
  {
    id: 'n-7',
    type: 'rental_cancelled',
    title: 'types.rental_cancelled.title',
    message: 'types.rental_cancelled.message',
    timestamp: iso(2 * DAY_MS),
    read: false,
    relatedId: 'RNT-QR4567',
  },
  {
    id: 'n-8',
    type: 'system',
    title: 'types.system.maintenance.title',
    message: 'types.system.maintenance.message',
    timestamp: iso(3 * DAY_MS),
    read: true,
  },
  {
    id: 'n-9',
    type: 'promo',
    title: 'types.promo.coupon.title',
    message: 'types.promo.coupon.message',
    messageParams: { code: 'MOLTECH10' },
    timestamp: iso(5 * DAY_MS),
    read: true,
  },
];
