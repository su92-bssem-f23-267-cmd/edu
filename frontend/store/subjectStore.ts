import { create } from 'zustand';
import { Subject } from '../types/academic';
import { subjectService } from '../services/subject.service';

interface SubjectState {
  subjects: Subject[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  filterStatus: string;
  currentPage: number;
  itemsPerPage: number;

  setSearchQuery: (query: string) => void;
  setFilterStatus: (status: string) => void;
  setCurrentPage: (page: number) => void;

  fetchSubjects: () => Promise<void>;
  addSubject: (subject: Omit<Subject, 'id'>) => Promise<void>;
  updateSubject: (id: string, updatedSubject: Partial<Subject>) => Promise<void>;
  deleteSubject: (id: string) => Promise<void>;

  getSubjectById: (id: string) => Subject | undefined;
}

export const useSubjectStore = create<SubjectState>((set, get) => ({
  subjects: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  filterStatus: 'all',
  currentPage: 1,
  itemsPerPage: 6,

  setSearchQuery: (query) => set({ searchQuery: query, currentPage: 1 }),
  setFilterStatus: (status) => set({ filterStatus: status, currentPage: 1 }),
  setCurrentPage: (page) => set({ currentPage: page }),

  fetchSubjects: async () => {
    set({ isLoading: true, error: null });
    try {
      const subjects = await subjectService.getSubjects();
      set({ subjects, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch subjects', isLoading: false });
    }
  },

  addSubject: async (subject) => {
    set({ isLoading: true, error: null });
    try {
      const newSubject = await subjectService.createSubject(subject);
      set((state) => ({
        subjects: [newSubject, ...state.subjects],
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to add subject', isLoading: false });
      throw err;
    }
  },

  updateSubject: async (id, updatedSubject) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await subjectService.updateSubject(id, updatedSubject);
      set((state) => ({
        subjects: state.subjects.map((sub) =>
          sub.id === id ? updated : sub
        ),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to update subject', isLoading: false });
      throw err;
    }
  },

  deleteSubject: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await subjectService.deleteSubject(id);
      set((state) => ({
        subjects: state.subjects.filter((sub) => sub.id !== id),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to delete subject', isLoading: false });
      throw err;
    }
  },

  getSubjectById: (id) => {
    return get().subjects.find((sub) => sub.id === id);
  },
}));

export default useSubjectStore;
