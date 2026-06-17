import { create } from 'zustand';
import { Teacher } from '../types/academic';
import { teacherService } from '../services/teacher.service';

interface TeacherState {
  teachers: Teacher[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  filterDepartment: string;
  filterStatus: string;
  currentPage: number;
  itemsPerPage: number;

  setSearchQuery: (query: string) => void;
  setFilterDepartment: (dept: string) => void;
  setFilterStatus: (status: string) => void;
  setCurrentPage: (page: number) => void;

  fetchTeachers: () => Promise<void>;
  addTeacher: (teacher: Omit<Teacher, 'id'>) => Promise<void>;
  updateTeacher: (id: string, updatedTeacher: Partial<Teacher>) => Promise<void>;
  deleteTeacher: (id: string) => Promise<void>;

  getTeacherById: (id: string) => Teacher | undefined;
}

export const useTeacherStore = create<TeacherState>((set, get) => ({
  teachers: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  filterDepartment: 'all',
  filterStatus: 'all',
  currentPage: 1,
  itemsPerPage: 6,

  setSearchQuery: (query) => set({ searchQuery: query, currentPage: 1 }),
  setFilterDepartment: (dept) => set({ filterDepartment: dept, currentPage: 1 }),
  setFilterStatus: (status) => set({ filterStatus: status, currentPage: 1 }),
  setCurrentPage: (page) => set({ currentPage: page }),

  fetchTeachers: async () => {
    set({ isLoading: true, error: null });
    try {
      const teachers = await teacherService.getTeachers();
      set({ teachers, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch teachers', isLoading: false });
    }
  },

  addTeacher: async (teacher) => {
    set({ isLoading: true, error: null });
    try {
      const newTeacher = await teacherService.createTeacher(teacher);
      set((state) => ({
        teachers: [newTeacher, ...state.teachers],
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to add teacher', isLoading: false });
      throw err;
    }
  },

  updateTeacher: async (id, updatedTeacher) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await teacherService.updateTeacher(id, updatedTeacher);
      set((state) => ({
        teachers: state.teachers.map((teach) =>
          teach.id === id ? updated : teach
        ),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to update teacher', isLoading: false });
      throw err;
    }
  },

  deleteTeacher: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await teacherService.deleteTeacher(id);
      set((state) => ({
        teachers: state.teachers.filter((teach) => teach.id !== id),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to delete teacher', isLoading: false });
      throw err;
    }
  },

  getTeacherById: (id) => {
    return get().teachers.find((teach) => teach.id === id);
  },
}));

export default useTeacherStore;
