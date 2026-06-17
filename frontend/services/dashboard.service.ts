import apiClient from '../lib/api';
import { ActivityLog, CalendarEvent, TodayClass } from '../types/dashboard';

export interface DashboardData {
  events: CalendarEvent[];
  activities: ActivityLog[];
  todayClasses: TodayClass[];
  feeStatusPaid: boolean;
}

export const dashboardService = {
  async getDashboardData(): Promise<DashboardData> {
    const response = await apiClient.get('/dashboard/stats');
    return response.data;
  },

  async payTuitionFee(): Promise<void> {
    await apiClient.post('/dashboard/pay-fee');
  },

  async getDashboardStats(): Promise<any> {
    const response = await apiClient.get('/reports/dashboard-stats');
    return response.data;
  },

  async getFinanceSummary(): Promise<any> {
    const response = await apiClient.get('/reports/finance-summary');
    return response.data;
  }
};

export default dashboardService;
