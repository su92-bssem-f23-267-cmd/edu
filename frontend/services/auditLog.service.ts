import apiClient from '../lib/api';
import { AuditLog } from '../types/settings';

export const auditLogService = {
  async getAuditLogs(): Promise<AuditLog[]> {
    const response = await apiClient.get('/audit-logs');
    return response.data;
  },

  async addLog(log: Omit<AuditLog, 'id' | 'timestamp'>): Promise<AuditLog> {
    const response = await apiClient.post('/audit-logs', log);
    return response.data;
  }
};

export default auditLogService;
