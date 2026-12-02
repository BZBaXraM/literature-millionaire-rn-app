import { create } from 'zustand';
import type { SecureStoragePort } from '@domain/ports/secureStorage';

export type ThemePreference = 'system' | 'light' | 'dark';

export const THEME_PREFERENCE_STORAGE_KEY = 'kitabxana_theme_preference_v1';

export interface ThemeState {
  preference: ThemePreference;
  hydrated: boolean;
  hydrate: (storage: SecureStoragePort) => Promise<void>;
  setPreference: (preference: ThemePreference, storage: SecureStoragePort) => Promise<void>;
  toggleTheme: (
    currentResolvedMode: 'light' | 'dark',
    storage: SecureStoragePort,
  ) => Promise<void>;
  resetForTests: () => void;
}

function parseStoredPreference(raw: string | null): ThemePreference {
  if (raw === 'light' || raw === 'dark' || raw === 'system') {
    return raw;
  }
  return 'system';
}

export const useThemeStore = create<ThemeState>((set) => ({
  preference: 'system',
  hydrated: false,

  hydrate: async (storage) => {
    try {
      const raw = await storage.getItem(THEME_PREFERENCE_STORAGE_KEY);
      set({ preference: parseStoredPreference(raw), hydrated: true });
    } catch {
      set({ preference: 'system', hydrated: true });
    }
  },

  setPreference: async (preference, storage) => {
    set({ preference, hydrated: true });
    try {
      await storage.setItem(THEME_PREFERENCE_STORAGE_KEY, preference);
    } catch {
      // Keep in-memory theme even if secure storage fails.
    }
  },

  toggleTheme: async (currentResolvedMode, storage) => {
    const next: ThemePreference = currentResolvedMode === 'dark' ? 'light' : 'dark';
    set({ preference: next, hydrated: true });
    try {
      await storage.setItem(THEME_PREFERENCE_STORAGE_KEY, next);
    } catch {
      // Keep in-memory theme even if secure storage fails.
    }
  },

  resetForTests: () => {
    set({ preference: 'system', hydrated: false });
  },
}));
