import { create } from 'zustand';
import { AuditLog } from '../types/settings';
import { auditLogService } from '../services/auditLog.service';

interface AuditLogState {
  logs: AuditLog[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  filterModule: string;
  filterStatus: string;
  
  setSearchQuery: (query: string) => void;
  setFilterModule: (mod: string) => void;
  setFilterStatus: (status: string) => void;
  
  fetchAuditLogs: () => Promise<void>;
  addLog: (log: Omit<AuditLog, 'id' | 'timestamp'>) => Promise<void>;
}

export const useAuditLogStore = create<AuditLogState>((set) => ({
  logs: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  filterModule: 'all',
  filterStatus: 'all',
  
  setSearchQuery: (query) => set({ searchQuery: query }),
  setFilterModule: (mod) => set({ filterModule: mod }),
  setFilterStatus: (status) => set({ filterStatus: status }),
  
  fetchAuditLogs: async () => {
    set({ isLoading: true, error: null });
    try {
      const logs = await auditLogService.getAuditLogs();
      set({ logs, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch audit logs', isLoading: false });
    }
  },

  addLog: async (log) => {
    set({ isLoading: true, error: null });
    try {
      const newLog = await auditLogService.addLog(log);
      set((state) => ({
        logs: [newLog, ...state.logs],
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to add log', isLoading: false });
      throw err;
    }
  },
}));

export default useAuditLogStore;
