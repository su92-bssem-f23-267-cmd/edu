import apiClient from '../lib/api';
import { Subject } from '../types/academic';

export const subjectService = {
  async getSubjects(): Promise<Subject[]> {
    const response = await apiClient.get('/subjects');
    return response.data;
  },

  async getSubjectById(id: string): Promise<Subject> {
    const response = await apiClient.get(`/subjects/${id}`);
    return response.data;
  },

  async createSubject(subject: Omit<Subject, 'id'>): Promise<Subject> {
    const response = await apiClient.post('/subjects', subject);
    return response.data;
  },

  async updateSubject(id: string, subject: Partial<Subject>): Promise<Subject> {
    const response = await apiClient.put(`/subjects/${id}`, subject);
    return response.data;
  },

  async deleteSubject(id: string): Promise<void> {
    await apiClient.delete(`/subjects/${id}`);
  }
};

export default subjectService;
