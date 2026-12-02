import {
  THEME_PREFERENCE_STORAGE_KEY,
  useThemeStore,
} from '@application/stores/useThemeStore';
import type { SecureStoragePort } from '@domain/ports/secureStorage';

function createMemoryStorage(initial: Record<string, string> = {}): SecureStoragePort {
  const data = new Map(Object.entries(initial));
  return {
    getItem: jest.fn(async (key: string) => data.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      data.set(key, value);
    }),
    deleteItem: jest.fn(async (key: string) => {
      data.delete(key);
    }),
  };
}

describe('useThemeStore', () => {
  beforeEach(() => {
    useThemeStore.getState().resetForTests();
  });

  it('hydrates stored preference and falls back to system on invalid values', async () => {
    const darkStorage = createMemoryStorage({ [THEME_PREFERENCE_STORAGE_KEY]: 'dark' });
    await useThemeStore.getState().hydrate(darkStorage);
    expect(useThemeStore.getState().preference).toBe('dark');
    expect(useThemeStore.getState().hydrated).toBe(true);

    useThemeStore.getState().resetForTests();
    const badStorage = createMemoryStorage({ [THEME_PREFERENCE_STORAGE_KEY]: 'neon' });
    await useThemeStore.getState().hydrate(badStorage);
    expect(useThemeStore.getState().preference).toBe('system');
  });

  it('persists explicit preference and toggles between light and dark', async () => {
    const storage = createMemoryStorage();
    await useThemeStore.getState().setPreference('dark', storage);
    expect(useThemeStore.getState().preference).toBe('dark');
    expect(storage.setItem).toHaveBeenCalledWith(THEME_PREFERENCE_STORAGE_KEY, 'dark');

    await useThemeStore.getState().toggleTheme('dark', storage);
    expect(useThemeStore.getState().preference).toBe('light');
    expect(storage.setItem).toHaveBeenLastCalledWith(THEME_PREFERENCE_STORAGE_KEY, 'light');

    await useThemeStore.getState().toggleTheme('light', storage);
    expect(useThemeStore.getState().preference).toBe('dark');
  });
});
