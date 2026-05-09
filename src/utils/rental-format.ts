type SupportedLocale = 'es-CO' | 'en-US';

function normalizeLocale(locale: string): SupportedLocale {
  return locale === 'es-CO' ? 'es-CO' : 'en-US';
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

const ES_MONTHS_LONG = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const ES_MONTHS_SHORT = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

const EN_MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const EN_MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Locale-aware date+time format used in rental detail/history screens.
 *
 * es-CO → "15 de abril, 2026 · 14:35"
 * en-US → "April 15, 2026 · 2:35 PM"
 *
 * Avoids `Intl.DateTimeFormat` because Hermes' Intl support has
 * historically been spotty across versions; manual formatting keeps
 * output deterministic.
 */
export function formatDateTime(iso: string, locale: string): string {
  const date = new Date(iso);
  const norm = normalizeLocale(locale);
  const day = date.getDate();
  const monthIndex = date.getMonth();
  const year = date.getFullYear();
  const hours24 = date.getHours();
  const minutes = date.getMinutes();

  if (norm === 'es-CO') {
    const month = ES_MONTHS_LONG[monthIndex] ?? '';
    return `${day} de ${month}, ${year} · ${pad(hours24)}:${pad(minutes)}`;
  }

  const month = EN_MONTHS_LONG[monthIndex] ?? '';
  const period = hours24 < 12 ? 'AM' : 'PM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${month} ${day}, ${year} · ${hours12}:${pad(minutes)} ${period}`;
}

/**
 * Locale-aware short date used in rental list rows.
 *
 * es-CO → "20 May 2025"
 * en-US → "May 20, 2025"
 */
export function formatShortDate(iso: string, locale: string): string {
  const date = new Date(iso);
  const norm = normalizeLocale(locale);
  const day = date.getDate();
  const monthIndex = date.getMonth();
  const year = date.getFullYear();
  if (norm === 'es-CO') {
    return `${day} ${ES_MONTHS_SHORT[monthIndex] ?? ''} ${year}`;
  }
  return `${EN_MONTHS_SHORT[monthIndex] ?? ''} ${day}, ${year}`;
}

/**
 * Duration between two ISO timestamps as "Xh Ymin" / "Ymin" / "Xh".
 * If `endedAtIso` is undefined, uses `Date.now()` (active rental).
 *
 * Locale-agnostic: the abbreviations "h" and "min" read naturally in
 * both Spanish and English. Negative diffs clamp to 0.
 */
export function formatDuration(
  startedAtIso: string,
  endedAtIso: string | undefined,
  _locale: string,
): string {
  const startMs = new Date(startedAtIso).getTime();
  const endMs = endedAtIso ? new Date(endedAtIso).getTime() : Date.now();
  const totalMinutes = Math.max(0, Math.floor((endMs - startMs) / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `${minutes}min`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${pad(minutes)}min`;
}

/**
 * Format a duration in whole minutes as "Xh Ymin" / "Ymin".
 * Kept for the rental-list row, which displays duration alongside the
 * date. New code should prefer `formatDuration` with ISO inputs.
 */
export function formatDurationFromMinutes(totalMinutes: number): string {
  if (totalMinutes <= 0) return '—';
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}min`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${pad(minutes)}min`;
}

function formatThousands(amount: number, separator: '.' | ','): string {
  const fixed = Math.round(amount).toString();
  return fixed.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
}

/**
 * COP-only currency formatter.
 *
 * es-CO → "$5.000"
 * en-US → "$5,000 COP" (suffix disambiguates from USD)
 *
 * When multi-currency lands (per-user wallet currency), this should
 * accept a currency code and pivot. For now COP is the only currency
 * the app handles.
 */
export function formatCurrency(amount: number, locale: string): string {
  const norm = normalizeLocale(locale);
  if (norm === 'es-CO') {
    return `$${formatThousands(amount, '.')}`;
  }
  return `$${formatThousands(amount, ',')} COP`;
}
