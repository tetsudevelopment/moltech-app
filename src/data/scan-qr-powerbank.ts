/**
 * Hardcoded data returned when the simulated QR scan completes.
 * In production this would come from decoding the actual QR + a backend
 * lookup of the powerbank.
 */
export const SIMULATED_POWERBANK = {
  id: 'pb-001',
  codigo: 'MT-8842',
  nivelBateria: 87,
} as const;

export const SCAN_DURATION_MS = 2000;
export const CAMERA_INIT_DELAY_MS = 1500;
