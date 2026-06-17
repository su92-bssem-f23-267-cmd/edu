import apiClient from '../lib/api';
import { UserSettings } from '../types/settings';

export const settingsService = {
  async getSettings(): Promise<UserSettings> {
    const response = await apiClient.get('/settings');
    return response.data;
  },

  async updateSettings(settings: Partial<UserSettings>): Promise<UserSettings> {
    const response = await apiClient.put('/settings', settings);
    return response.data;
  }
};

export default settingsService;
