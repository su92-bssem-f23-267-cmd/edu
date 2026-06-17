import { create } from 'zustand';
import { ActivityLog, CalendarEvent, TodayClass } from '../types/dashboard';
import { dashboardService } from '../services/dashboard.service';

interface DashboardState {
  events: CalendarEvent[];
  activities: ActivityLog[];
  todayClasses: TodayClass[];
  feeStatusPaid: boolean;
  isLoading: boolean;
  error: string | null;
  
  dashboardStats: {
    counts: { students: number; teachers: number; classes: number };
    financials: { totalBilled: number; totalCollected: number; totalOutstanding: number };
  } | null;
  financeSummary: {
    PAID: { count: number; total: number };
    UNPAID: { count: number; total: number };
    PARTIALLY_PAID: { count: number; total: number };
    OVERDUE: { count: number; total: number };
    VOID: { count: number; total: number };
  } | null;
  
  fetchDashboardData: () => Promise<void>;
  fetchDashboardStats: () => Promise<void>;
  payTuitionFee: () => Promise<void>;
  markTeacherAttendance: (classId: string) => void;
  postAnnouncement: (user: string, message: string) => void;
  addStudentMock: (name: string, email: string) => void;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  events: [],
  activities: [],
  todayClasses: [],
  feeStatusPaid: false,
  isLoading: false,
  error: null,
  dashboardStats: null,
  financeSummary: null,

  fetchDashboardData: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await dashboardService.getDashboardData();
      set({
        events: data.events,
        activities: data.activities,
        todayClasses: data.todayClasses,
        feeStatusPaid: data.feeStatusPaid,
        isLoading: false,
      });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch dashboard data', isLoading: false });
    }
  },

  fetchDashboardStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const [stats, finance] = await Promise.all([
        dashboardService.getDashboardStats(),
        dashboardService.getFinanceSummary(),
      ]);
      set({
        dashboardStats: stats,
        financeSummary: finance,
        isLoading: false,
      });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch dashboard stats', isLoading: false });
    }
  },

  payTuitionFee: async () => {
    set({ isLoading: true, error: null });
    try {
      await dashboardService.payTuitionFee();
      set({ feeStatusPaid: true, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Payment failed', isLoading: false });
      throw err;
    }
  },

  markTeacherAttendance: (classId) => {
    set((state) => ({
      activities: [
        {
          id: `act_${Date.now()}`,
          user: 'Prof. Alan Turing (Teacher)',
          action: 'marked class attendance roll',
          target: state.todayClasses.find((c) => c.id === classId)?.subject || 'Class',
          time: 'Just now',
        },
        ...state.activities,
      ],
    }));
  },

  postAnnouncement: (user, message) => {
    set((state) => ({
      activities: [
        {
          id: `act_${Date.now()}`,
          user,
          action: 'published campus alert',
          target: message.length > 25 ? `${message.substring(0, 25)}...` : message,
          time: 'Just now',
        },
        ...state.activities,
      ],
    }));
  },

  addStudentMock: (name, email) => {
    set((state) => ({
      activities: [
        {
          id: `act_${Date.now()}`,
          user: 'Marcus Vance (Admin)',
          action: 'onboarded new student profile',
          target: `${name} (${email})`,
          time: 'Just now',
        },
        ...state.activities,
      ],
    }));
  },
}));

export default useDashboardStore;
