const SPANISH_MONTHS_SHORT = [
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

/**
 * Format ISO date as "20 May 2025" with Spanish month abbreviations.
 */
export function formatRentalDate(isoDate: string): string {
  const date = new Date(isoDate);
  const day = date.getDate();
  const month = SPANISH_MONTHS_SHORT[date.getMonth()] ?? '';
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

/**
 * Format duration in minutes as "2h 15m" or "45m".
 */
export function formatRentalDuration(minutes: number): string {
  if (minutes === 0) return '—';
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (hours === 0) return `${remainingMinutes}m`;
  return `${hours}h ${String(remainingMinutes).padStart(2, '0')}m`;
}

/**
 * Format COP currency as "$11.250" with thousands separator.
 */
export function formatCOP(amount: number): string {
  return `$${amount.toLocaleString('es-CO')}`;
}
