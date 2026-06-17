import apiClient from '../lib/api';
import { LeaveRequest } from '../types/attendance';

export const leaveService = {
  async getLeaves(): Promise<LeaveRequest[]> {
    const response = await apiClient.get('/leave-requests');
    return response.data;
  },

  async submitLeaveRequest(request: Omit<LeaveRequest, 'id' | 'createdAt' | 'status'>): Promise<LeaveRequest> {
    const response = await apiClient.post('/leave-requests', request);
    return response.data;
  },

  async cancelLeaveRequest(id: string): Promise<void> {
    await apiClient.delete(`/leave-requests/${id}`);
  },

  async approveLeaveRequest(id: string): Promise<LeaveRequest> {
    const response = await apiClient.put(`/leave-requests/${id}/approve`);
    return response.data;
  },

  async rejectLeaveRequest(id: string, reason: string): Promise<LeaveRequest> {
    const response = await apiClient.put(`/leave-requests/${id}/reject`, { reason });
    return response.data;
  }
};

export default leaveService;
