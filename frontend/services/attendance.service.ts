import apiClient from '../lib/api';
import { AttendanceRecord, AttendanceStatus } from '../types/attendance';

export const attendanceService = {
  async getAttendance(params?: { date?: string; classId?: string; studentId?: string }): Promise<AttendanceRecord[]> {
    const response = await apiClient.get('/attendance', { params });
    return response.data;
  },

  async submitAttendance(records: Omit<AttendanceRecord, 'id'>[]): Promise<AttendanceRecord[]> {
    const response = await apiClient.post('/attendance', { records });
    return response.data;
  },

  async updateAttendanceRecord(id: string, status: AttendanceStatus, remarks?: string): Promise<AttendanceRecord> {
    const response = await apiClient.put(`/attendance/${id}`, { status, remarks });
    return response.data;
  },

  async deleteAttendanceRecord(id: string): Promise<void> {
    await apiClient.delete(`/attendance/${id}`);
  }
};

export default attendanceService;
