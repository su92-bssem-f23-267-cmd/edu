import apiClient from '../lib/api';
import { Parent } from '../types/academic';

export const parentService = {
  async getParents(): Promise<Parent[]> {
    const response = await apiClient.get('/parents');
    return response.data;
  },

  async getParentById(id: string): Promise<Parent> {
    const response = await apiClient.get(`/parents/${id}`);
    return response.data;
  },

  async createParent(parent: Omit<Parent, 'id'>): Promise<Parent> {
    // Backend CreateParentDto doesn't allow 'status'. Strip it out.
    const { status, ...allowedParent } = parent as any;
    const response = await apiClient.post('/parents', allowedParent);
    return response.data;
  },

  async updateParent(id: string, parent: Partial<Parent>): Promise<Parent> {
    // Only send valid fields for UpdateParentDto (status is not allowed)
    const { status, ...allowedParent } = parent as any;
    const response = await apiClient.put(`/parents/${id}`, allowedParent);
    return response.data;
  },

  async deleteParent(id: string): Promise<void> {
    await apiClient.delete(`/parents/${id}`);
  }
};

export default parentService;
