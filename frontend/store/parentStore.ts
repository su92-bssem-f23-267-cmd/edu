import { create } from 'zustand';
import { Parent, Student } from '../types/academic';
import { parentService } from '../services/parent.service';
import { dashboardService } from '../services/dashboard.service';

interface ParentState {
  parents: Parent[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  filterStatus: string;
  currentPage: number;
  itemsPerPage: number;

  // Multi-child enhancements
  selectedChild: Student | null;
  childrenList: Student[];
  childSwitcherState: { selectedId: string | null };
  studentFees: Record<string, { invoiceNumber: string; amount: number; dueDate: string; isPaid: boolean }>;

  setSearchQuery: (query: string) => void;
  setFilterStatus: (status: string) => void;
  setCurrentPage: (page: number) => void;

  fetchParents: () => Promise<void>;
  addParent: (parent: Omit<Parent, 'id'>) => Promise<void>;
  updateParent: (id: string, updatedParent: Partial<Parent>) => Promise<void>;
  deleteParent: (id: string) => Promise<void>;

  getParentById: (id: string) => Parent | undefined;

  // Multi-child actions
  setSelectedChild: (child: Student | null) => void;
  setChildrenList: (children: Student[]) => void;
  setChildSwitcherState: (state: { selectedId: string | null }) => void;
  payStudentFee: (studentId: string) => Promise<void>;
}

const INITIAL_STUDENT_FEES = {
  'usr_4': { invoiceNumber: 'INV-001', amount: 350.00, dueDate: '2026-06-20', isPaid: false },
  'student_3': { invoiceNumber: 'INV-002', amount: 250.00, dueDate: '2026-06-20', isPaid: true },
  'student_4': { invoiceNumber: 'INV-003', amount: 300.00, dueDate: '2026-06-20', isPaid: false },
  'student_2': { invoiceNumber: 'INV-004', amount: 400.00, dueDate: '2026-06-20', isPaid: false },
  'student_5': { invoiceNumber: 'INV-005', amount: 380.00, dueDate: '2026-06-20', isPaid: false },
  'student_6': { invoiceNumber: 'INV-006', amount: 290.00, dueDate: '2026-06-20', isPaid: true },
};

export const useParentStore = create<ParentState>((set, get) => ({
  parents: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  filterStatus: 'all',
  currentPage: 1,
  itemsPerPage: 6,

  // Initial Multi-child states
  selectedChild: null,
  childrenList: [],
  childSwitcherState: { selectedId: null },
  studentFees: INITIAL_STUDENT_FEES,

  setSearchQuery: (query) => set({ searchQuery: query, currentPage: 1 }),
  setFilterStatus: (status) => set({ filterStatus: status, currentPage: 1 }),
  setCurrentPage: (page) => set({ currentPage: page }),

  fetchParents: async () => {
    set({ isLoading: true, error: null });
    try {
      const parents = await parentService.getParents();
      set({ parents, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch parents', isLoading: false });
    }
  },

  addParent: async (parent) => {
    set({ isLoading: true, error: null });
    try {
      const newParent = await parentService.createParent(parent);
      set((state) => ({
        parents: [newParent, ...state.parents],
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to add parent', isLoading: false });
      throw err;
    }
  },

  updateParent: async (id, updatedParent) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await parentService.updateParent(id, updatedParent);
      set((state) => ({
        parents: state.parents.map((p) =>
          p.id === id ? updated : p
        ),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to update parent', isLoading: false });
      throw err;
    }
  },

  deleteParent: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await parentService.deleteParent(id);
      set((state) => ({
        parents: state.parents.filter((p) => p.id !== id),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to delete parent', isLoading: false });
      throw err;
    }
  },

  getParentById: (id) => {
    return get().parents.find((p) => p.id === id);
  },

  // Multi-child actions
  setSelectedChild: (child) => {
    if (typeof window !== 'undefined' && child) {
      localStorage.setItem('inst_parent_selected_child_id', child.id);
    }
    set({ 
      selectedChild: child,
      childSwitcherState: { selectedId: child ? child.id : null }
    });
  },

  setChildrenList: (children) => set({ childrenList: children }),
  
  setChildSwitcherState: (switcherState) => set({ childSwitcherState: switcherState }),

  payStudentFee: async (studentId) => {
    set({ isLoading: true, error: null });
    try {
      await dashboardService.payTuitionFee();
      set((state) => {
        const currentFee = state.studentFees[studentId];
        if (!currentFee) return { isLoading: false };
        return {
          isLoading: false,
          studentFees: {
            ...state.studentFees,
            [studentId]: {
              ...currentFee,
              isPaid: true
            }
          }
        };
      });
    } catch (err: any) {
      set({ error: err.message || 'Payment failed', isLoading: false });
      throw err;
    }
  }
}));

export default useParentStore;
