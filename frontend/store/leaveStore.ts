import { create } from 'zustand';
import { LeaveRequest } from '../types/attendance';
import { leaveService } from '../services/leave.service';

interface LeaveState {
  leaves: LeaveRequest[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  filterStatus: string;
  filterType: string;
  currentPage: number;
  itemsPerPage: number;

  setSearchQuery: (query: string) => void;
  setFilterStatus: (status: string) => void;
  setFilterType: (type: string) => void;
  setCurrentPage: (page: number) => void;

  fetchLeaves: () => Promise<void>;
  submitLeaveRequest: (request: Omit<LeaveRequest, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  cancelLeaveRequest: (id: string) => Promise<void>;
  approveLeaveRequest: (id: string) => Promise<void>;
  rejectLeaveRequest: (id: string, reason: string) => Promise<void>;
  
  getLeavesByRequester: (id: string) => LeaveRequest[];
  getLeavesByStudent: (studentId: string) => LeaveRequest[];
}

export const useLeaveStore = create<LeaveState>((set, get) => ({
  leaves: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  filterStatus: 'all',
  filterType: 'all',
  currentPage: 1,
  itemsPerPage: 6,

  setSearchQuery: (query) => set({ searchQuery: query, currentPage: 1 }),
  setFilterStatus: (status) => set({ filterStatus: status, currentPage: 1 }),
  setFilterType: (type) => set({ filterType: type, currentPage: 1 }),
  setCurrentPage: (page) => set({ currentPage: page }),

  fetchLeaves: async () => {
    set({ isLoading: true, error: null });
    try {
      const leaves = await leaveService.getLeaves();
      set({ leaves, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch leaves', isLoading: false });
    }
  },

  submitLeaveRequest: async (req) => {
    set({ isLoading: true, error: null });
    try {
      const newLeave = await leaveService.submitLeaveRequest(req);
      set((state) => ({
        leaves: [newLeave, ...state.leaves],
        isLoading: false
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to submit leave request', isLoading: false });
      throw err;
    }
  },

  cancelLeaveRequest: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await leaveService.cancelLeaveRequest(id);
      set((state) => ({
        leaves: state.leaves.filter((leave) => leave.id !== id),
        isLoading: false
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to cancel leave request', isLoading: false });
      throw err;
    }
  },

  approveLeaveRequest: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await leaveService.approveLeaveRequest(id);
      set((state) => ({
        leaves: state.leaves.map((leave) =>
          leave.id === id ? updated : leave
        ),
        isLoading: false
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to approve leave request', isLoading: false });
      throw err;
    }
  },

  rejectLeaveRequest: async (id, reason) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await leaveService.rejectLeaveRequest(id, reason);
      set((state) => ({
        leaves: state.leaves.map((leave) =>
          leave.id === id ? updated : leave
        ),
        isLoading: false
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to reject leave request', isLoading: false });
      throw err;
    }
  },

  getLeavesByRequester: (id) => {
    return get().leaves.filter((leave) => leave.requesterId === id);
  },

  getLeavesByStudent: (studentId) => {
    return get().leaves.filter((leave) => 
      leave.studentId === studentId || (leave.requesterId === studentId && leave.requesterRole === 'STUDENT')
    );
  }
}));

export default useLeaveStore;
