import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { UserSettings } from '../types/settings';
import { settingsService } from '../services/settings.service';

interface SettingsState {
  settings: UserSettings;
  isLoading: boolean;
  error: string | null;
  
  fetchSettings: () => Promise<void>;
  updateSettings: (updated: Partial<UserSettings>) => Promise<void>;
  applyFontScale: () => void;
}

const isClient = typeof window !== 'undefined';

const DEFAULT_SETTINGS: UserSettings = {
  language: 'English',
  timezone: 'GMT+5:00',
  dateFormat: 'YYYY-MM-DD',
  emailNotifications: true,
  smsNotifications: false,
  pushNotifications: true,
  theme: 'system',
  fontScaling: 100,
  reduceMotion: false,
  dataVisibility: 'Institutional',
  activityStatus: true,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      isLoading: false,
      error: null,

      fetchSettings: async () => {
        set({ isLoading: true, error: null });
        try {
          const settings = await settingsService.getSettings();
          set({ settings, isLoading: false });
          // Apply font scale on fetch
          if (isClient) {
            const root = window.document.documentElement;
            root.classList.remove('font-scale-100', 'font-scale-110', 'font-scale-120');
            root.classList.add(`font-scale-${settings.fontScaling}`);
          }
        } catch (err: any) {
          set({ error: err.message || 'Failed to fetch settings', isLoading: false });
        }
      },

      updateSettings: async (updated) => {
        set({ isLoading: true, error: null });
        try {
          const newSettings = await settingsService.updateSettings(updated);
          set({ settings: newSettings, isLoading: false });
          
          // Apply font scaling instantly if browser client
          if (isClient && updated.fontScaling !== undefined) {
            const root = window.document.documentElement;
            root.classList.remove('font-scale-100', 'font-scale-110', 'font-scale-120');
            root.classList.add(`font-scale-${updated.fontScaling}`);
          }
        } catch (err: any) {
          set({ error: err.message || 'Failed to update settings', isLoading: false });
          throw err;
        }
      },

      applyFontScale: () => {
        if (isClient) {
          const scale = get().settings.fontScaling;
          const root = window.document.documentElement;
          root.classList.remove('font-scale-100', 'font-scale-110', 'font-scale-120');
          root.classList.add(`font-scale-${scale}`);
        }
      },
    }),
    {
      name: 'inst_settings_store',
      storage: createJSONStorage(() => (isClient ? localStorage : {
        getItem: () => null,
        setItem: () => {},
        removeItem: () => {},
      })),
      // Only persist local layout/theme state on hydrate fallback
      partialize: (state) => ({
        settings: state.settings,
      }),
    }
  )
);

export default useSettingsStore;
