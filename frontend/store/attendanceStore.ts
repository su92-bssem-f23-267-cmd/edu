import { create } from 'zustand';
import { AttendanceRecord, AttendanceStatus } from '../types/attendance';
import { attendanceService } from '../services/attendance.service';

interface AttendanceState {
  attendance: AttendanceRecord[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  filterClass: string;
  filterStatus: string;
  filterDate: string; // YYYY-MM-DD
  currentPage: number;
  itemsPerPage: number;

  setSearchQuery: (query: string) => void;
  setFilterClass: (classId: string) => void;
  setFilterStatus: (status: string) => void;
  setFilterDate: (date: string) => void;
  setCurrentPage: (page: number) => void;

  fetchAttendance: (params?: { date?: string; classId?: string; studentId?: string }) => Promise<void>;
  submitAttendance: (records: Omit<AttendanceRecord, 'id'>[]) => Promise<void>;
  updateAttendanceRecord: (id: string, status: AttendanceStatus, remarks?: string) => Promise<void>;
  deleteAttendanceRecord: (id: string) => Promise<void>;
  
  getAttendanceByDateAndClass: (date: string, classId: string) => AttendanceRecord[];
  getAttendanceByStudent: (studentId: string) => AttendanceRecord[];
}

export const useAttendanceStore = create<AttendanceState>((set, get) => ({
  attendance: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  filterClass: 'all',
  filterStatus: 'all',
  filterDate: '2026-06-13', // default current date
  currentPage: 1,
  itemsPerPage: 8,

  setSearchQuery: (query) => set({ searchQuery: query, currentPage: 1 }),
  setFilterClass: (classId) => set({ filterClass: classId, currentPage: 1 }),
  setFilterStatus: (status) => set({ filterStatus: status, currentPage: 1 }),
  setFilterDate: (date) => set({ filterDate: date, currentPage: 1 }),
  setCurrentPage: (page) => set({ currentPage: page }),

  fetchAttendance: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const attendance = await attendanceService.getAttendance(params);
      set({ attendance, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch attendance', isLoading: false });
    }
  },

  submitAttendance: async (newRecords) => {
    set({ isLoading: true, error: null });
    try {
      const records = await attendanceService.submitAttendance(newRecords);
      set((state) => {
        // Prevent duplicate records for the same date + student combinations
        const filtered = state.attendance.filter((rec) => 
          !records.some((r) => r.date === rec.date && r.studentId === rec.studentId)
        );
        return {
          attendance: [...records, ...filtered],
          isLoading: false
        };
      });
    } catch (err: any) {
      set({ error: err.message || 'Failed to submit attendance', isLoading: false });
      throw err;
    }
  },

  updateAttendanceRecord: async (id, status, remarks) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await attendanceService.updateAttendanceRecord(id, status, remarks);
      set((state) => ({
        attendance: state.attendance.map((rec) =>
          rec.id === id ? updated : rec
        ),
        isLoading: false
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to update attendance record', isLoading: false });
      throw err;
    }
  },

  deleteAttendanceRecord: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await attendanceService.deleteAttendanceRecord(id);
      set((state) => ({
        attendance: state.attendance.filter((rec) => rec.id !== id),
        isLoading: false
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to delete attendance record', isLoading: false });
      throw err;
    }
  },

  getAttendanceByDateAndClass: (date, classId) => {
    return get().attendance.filter((rec) => 
      rec.date === date && (classId === 'all' || rec.classId === classId)
    );
  },

  getAttendanceByStudent: (studentId) => {
    return get().attendance.filter((rec) => rec.studentId === studentId);
  }
}));

export default useAttendanceStore;
