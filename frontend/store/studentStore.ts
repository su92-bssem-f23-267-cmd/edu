import { create } from 'zustand';
import { Student } from '../types/academic';
import { studentService } from '../services/student.service';

interface StudentState {
  students: Student[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  filterClass: string;
  filterStatus: string;
  currentPage: number;
  itemsPerPage: number;
  
  setSearchQuery: (query: string) => void;
  setFilterClass: (classId: string) => void;
  setFilterStatus: (status: string) => void;
  setCurrentPage: (page: number) => void;
  
  fetchStudents: () => Promise<void>;
  addStudent: (student: Omit<Student, 'id'>) => Promise<void>;
  updateStudent: (id: string, updatedStudent: Partial<Student>) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
  
  getStudentById: (id: string) => Student | undefined;
}

export const useStudentStore = create<StudentState>((set, get) => ({
  students: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  filterClass: 'all',
  filterStatus: 'all',
  currentPage: 1,
  itemsPerPage: 6,

  setSearchQuery: (query) => set({ searchQuery: query, currentPage: 1 }),
  setFilterClass: (classId) => set({ filterClass: classId, currentPage: 1 }),
  setFilterStatus: (status) => set({ filterStatus: status, currentPage: 1 }),
  setCurrentPage: (page) => set({ currentPage: page }),

  fetchStudents: async () => {
    set({ isLoading: true, error: null });
    try {
      const students = await studentService.getStudents();
      set({ students, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch students', isLoading: false });
    }
  },

  addStudent: async (student) => {
    set({ isLoading: true, error: null });
    try {
      const newStudent = await studentService.createStudent(student);
      set((state) => ({
        students: [newStudent, ...state.students],
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to add student', isLoading: false });
      throw err;
    }
  },

  updateStudent: async (id, updatedStudent) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await studentService.updateStudent(id, updatedStudent);
      set((state) => ({
        students: state.students.map((stud) =>
          stud.id === id ? updated : stud
        ),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to update student', isLoading: false });
      throw err;
    }
  },

  deleteStudent: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await studentService.deleteStudent(id);
      set((state) => ({
        students: state.students.filter((stud) => stud.id !== id),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to delete student', isLoading: false });
      throw err;
    }
  },

  getStudentById: (id) => {
    return get().students.find((stud) => stud.id === id);
  },
}));

export default useStudentStore;
