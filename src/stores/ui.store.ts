import { create } from 'zustand';

import type { ColorMode } from '@/theme';

export type ThemePreference = ColorMode | 'system';

interface UIState {
  themePreference: ThemePreference;
  setThemePreference: (preference: ThemePreference) => void;
}

/**
 * UI store: theme preference, locale preference, banners, etc.
 *
 * Currently in-memory only. Persistence will be added in the storage
 * block via MMKV (preference is non-sensitive, doesn't need SecureStore).
 */
export const useUIStore = create<UIState>((set) => ({
  themePreference: 'system',
  setThemePreference: (preference) => set({ themePreference: preference }),
}));
