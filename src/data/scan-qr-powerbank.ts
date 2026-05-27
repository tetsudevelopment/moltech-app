/**
 * Timing constants for the QR scan animation.
 * The SIMULATED_POWERBANK mock has been removed — the real rental flow
 * fetches available power banks via GET /stations/:id/power-banks
 * (see src/api/endpoints/power-banks.api.ts).
 */
export const SCAN_DURATION_MS = 2000;
export const CAMERA_INIT_DELAY_MS = 1500;
