import { create } from 'zustand';
import { Class } from '../types/academic';
import { classService } from '../services/class.service';

interface ClassState {
  classes: Class[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  filterStatus: string;
  currentPage: number;
  itemsPerPage: number;

  setSearchQuery: (query: string) => void;
  setFilterStatus: (status: string) => void;
  setCurrentPage: (page: number) => void;

  fetchClasses: () => Promise<void>;
  addClass: (cls: Omit<Class, 'id' | 'studentsCount'>) => Promise<void>;
  updateClass: (id: string, updatedClass: Partial<Class>) => Promise<void>;
  deleteClass: (id: string) => Promise<void>;

  getClassById: (id: string) => Class | undefined;
}

export const useClassStore = create<ClassState>((set, get) => ({
  classes: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  filterStatus: 'all',
  currentPage: 1,
  itemsPerPage: 6,

  setSearchQuery: (query) => set({ searchQuery: query, currentPage: 1 }),
  setFilterStatus: (status) => set({ filterStatus: status, currentPage: 1 }),
  setCurrentPage: (page) => set({ currentPage: page }),

  fetchClasses: async () => {
    set({ isLoading: true, error: null });
    try {
      const classes = await classService.getClasses();
      set({ classes, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch classes', isLoading: false });
    }
  },

  addClass: async (cls) => {
    set({ isLoading: true, error: null });
    try {
      const newClass = await classService.createClass(cls);
      set((state) => ({
        classes: [newClass, ...state.classes],
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to add class', isLoading: false });
      throw err;
    }
  },

  updateClass: async (id, updatedClass) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await classService.updateClass(id, updatedClass);
      set((state) => ({
        classes: state.classes.map((cls) =>
          cls.id === id ? updated : cls
        ),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to update class', isLoading: false });
      throw err;
    }
  },

  deleteClass: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await classService.deleteClass(id);
      set((state) => ({
        classes: state.classes.filter((cls) => cls.id !== id),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to delete class', isLoading: false });
      throw err;
    }
  },

  getClassById: (id) => {
    return get().classes.find((cls) => cls.id === id);
  },
}));

export default useClassStore;
