// Fecha y hora: 2026-12-19 15:50:00-04:00
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type OlivaThemeMode = 'oliva-luxury' | 'oliva-contrast';

interface ThemeState {
  theme: OlivaThemeMode;
  setTheme: (theme: OlivaThemeMode) => void;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'oliva-luxury',
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set({ theme: get().theme === 'oliva-luxury' ? 'oliva-contrast' : 'oliva-luxury' }),
    }),
    {
      name: 'oliva-theme-preference',
    }
  )
);
