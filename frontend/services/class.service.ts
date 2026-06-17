import apiClient from '../lib/api';
import { Class } from '../types/academic';

export const classService = {
  async getClasses(): Promise<Class[]> {
    const response = await apiClient.get('/classes');
    return response.data;
  },

  async getClassById(id: string): Promise<Class> {
    const response = await apiClient.get(`/classes/${id}`);
    return response.data;
  },

  async createClass(classData: Omit<Class, 'id' | 'studentsCount'>): Promise<Class> {
    const response = await apiClient.post('/classes', classData);
    return response.data;
  },

  async updateClass(id: string, classData: Partial<Class>): Promise<Class> {
    const response = await apiClient.put(`/classes/${id}`, classData);
    return response.data;
  },

  async deleteClass(id: string): Promise<void> {
    await apiClient.delete(`/classes/${id}`);
  }
};

export default classService;
