import { createMMKV } from 'react-native-mmkv';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

const storage = createMMKV({ id: 'cooknote-storage' });

const mmkvStateStorage: StateStorage = {
  getItem: (name: string): string | null => {
    return storage.getString(name) ?? null;
  },
  setItem: (name: string, value: string): void => {
    storage.set(name, value);
  },
  removeItem: (name: string): void => {
    storage.remove(name);
  },
};

export const mmkvStorage = createJSONStorage(() => mmkvStateStorage);

const THEME_STORAGE_KEY = 'cooknote-theme-mode';

export type ThemeMode = 'light' | 'dark';

export function getThemePreference(): ThemeMode {
  const saved = storage.getString(THEME_STORAGE_KEY);
  return saved === 'dark' ? 'dark' : 'light';
}

export function setThemePreference(mode: ThemeMode): void {
  storage.set(THEME_STORAGE_KEY, mode);
}
