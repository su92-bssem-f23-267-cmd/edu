import apiClient from '../lib/api';
import { Teacher } from '../types/academic';

export const teacherService = {
  async getTeachers(): Promise<Teacher[]> {
    const response = await apiClient.get('/teachers');
    return response.data;
  },

  async getTeacherById(id: string): Promise<Teacher> {
    const response = await apiClient.get(`/teachers/${id}`);
    return response.data;
  },

  async createTeacher(teacher: Omit<Teacher, 'id'>): Promise<Teacher> {
    const response = await apiClient.post('/teachers', teacher);
    return response.data;
  },

  async updateTeacher(id: string, teacher: Partial<Teacher>): Promise<Teacher> {
    const response = await apiClient.put(`/teachers/${id}`, teacher);
    return response.data;
  },

  async deleteTeacher(id: string): Promise<void> {
    await apiClient.delete(`/teachers/${id}`);
  }
};

export default teacherService;
