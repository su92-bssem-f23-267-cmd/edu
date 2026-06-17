import apiClient from '../lib/api';
import { TimetableEntry } from '../types/attendance';

export const timetableService = {
  async getTimetable(): Promise<TimetableEntry[]> {
    const response = await apiClient.get('/timetables');
    return response.data;
  },

  async addTimetableEntry(entry: Omit<TimetableEntry, 'id'>): Promise<TimetableEntry> {
    const response = await apiClient.post('/timetables', entry);
    return response.data;
  },

  async updateTimetableEntry(id: string, entry: Partial<TimetableEntry>): Promise<TimetableEntry> {
    const response = await apiClient.put(`/timetables/${id}`, entry);
    return response.data;
  },

  async deleteTimetableEntry(id: string): Promise<void> {
    await apiClient.delete(`/timetables/${id}`);
  }
};

export default timetableService;
