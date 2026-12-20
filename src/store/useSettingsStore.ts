// Fecha y hora: 2026-12-19 23:22:00-04:00
import { create } from 'zustand';
import { DEFAULT_BUSINESS_SETTINGS, settingsService } from '@/services/settings.service';
import type { BusinessSettings } from '@/types/domain';

interface SettingsState {
  settings: BusinessSettings;
  loaded: boolean;
  saving: boolean;
  fetchSettings: () => Promise<void>;
  updateSettings: (patch: Partial<Omit<BusinessSettings, 'id' | 'updated_at'>>) => Promise<BusinessSettings>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: DEFAULT_BUSINESS_SETTINGS,
  loaded: false,
  saving: false,
  fetchSettings: async () => {
    try {
      const data = await settingsService.get();
      set({ settings: data, loaded: true });
    } catch {
      set({ loaded: true });
    }
  },
  updateSettings: async (patch) => {
    set({ saving: true });
    try {
      const saved = await settingsService.save(patch);
      set({ settings: saved, saving: false, loaded: true });
      return saved;
    } catch (err) {
      set({ saving: false });
      throw err;
    }
  },
}));
