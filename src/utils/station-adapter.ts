import type { Station } from '@/data/stations';
import type { PublicStation } from '@/validators/station.schema';

/**
 * Default description used when the backend station has no description set.
 * Moved from src/data/stations.ts when MOCK_STATIONS was removed.
 */
const DEFAULT_DESCRIPTION =
  'Unidades Moltech X-10 de carga rápida. Compatibles con USB-C, Lightning y Micro-USB.';

/**
 * Derives whether a station is currently open based on its openingTime and
 * closingTime fields (full ISO 8601 strings from Date.toISOString(), e.g.
 * "2024-01-01T06:00:00.000Z"). We extract only the HH:MM portion to compare
 * against the device's local time.
 *
 * TECH DEBT: midnight-crossing schedules (e.g. 22:00–02:00) are NOT handled.
 * All current stations operate within the same calendar day. If that changes,
 * the comparison logic below will need to account for day overflow.
 */
function deriveIsOpen(openingTime: string | null, closingTime: string | null): boolean {
  if (openingTime === null || closingTime === null) {
    return true; // no schedule set — treat as always open
  }

  // Extract HH and MM from the ISO string's time component.
  // toISOString() always produces "YYYY-MM-DDTHH:MM:SS.mmmZ" — we parse UTC
  // time components which represent the configured station hours.
  const openDate = new Date(openingTime);
  const closeDate = new Date(closingTime);

  if (isNaN(openDate.getTime()) || isNaN(closeDate.getTime())) {
    return true; // unparseable — default to open
  }

  // The backend serializes schedule times with the configured wall-clock hour in
  // the UTC position (e.g. "06:00" -> "...T06:00:00.000Z"), so we read the stored
  // hours via getUTC* to recover that wall-clock value. We then compare it against
  // the DEVICE'S LOCAL wall-clock time: stations operate on Colombia local hours,
  // so this is a wall-clock vs wall-clock comparison that ignores timezone offset.
  const openMinutes = openDate.getUTCHours() * 60 + openDate.getUTCMinutes();
  const closeMinutes = closeDate.getUTCHours() * 60 + closeDate.getUTCMinutes();

  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  return nowMinutes >= openMinutes && nowMinutes < closeMinutes;
}

/**
 * Maps a PublicStation (API camelCase shape) to the UI Station type used
 * by the map screen and StationBottomSheet.
 *
 * Pure function — no React Native / Expo imports. Safe to unit-test in Node.
 */
export function adaptStation(api: PublicStation): Station {
  const estado = (() => {
    if (api.status === 'maintenance' || api.status === 'offline') return 'mantenimiento';
    if (api.availablePowerBanks <= 0) return 'lleno';
    return 'listo';
  })();

  return {
    id: api.id,
    nombre: api.name,
    latitude: parseFloat(api.latitude) || 0,
    longitude: parseFloat(api.longitude) || 0,
    // distanciaMetros is a placeholder — the map screen computes real distance
    // from GPS coords via the stationsWithDistance useMemo.
    distanciaMetros: 0,
    disponibles: api.availablePowerBanks,
    precioPorHora: parseFloat(api.hourlyRate) || 0,
    estado,
    abierto: deriveIsOpen(api.openingTime, api.closingTime),
    descripcion: api.description ?? DEFAULT_DESCRIPTION,
    // exactOptionalPropertyTypes: omit zona when null rather than assigning undefined
    ...(api.zone != null ? { zona: api.zone } : {}),
  };
}
