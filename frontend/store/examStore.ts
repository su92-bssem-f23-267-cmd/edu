import { create } from 'zustand';
import { Exam, ExamSchedule, ExamScheduleSlot } from '../types/exam';
import { examService } from '../services/exam.service';

interface ExamState {
  exams: Exam[];
  schedules: ExamSchedule[];
  isLoading: boolean;
  error: string | null;
  selectedExamId: string | null;
  searchQuery: string;
  filterClassId: string;
  filterStatus: string;

  setSearchQuery: (query: string) => void;
  setFilterClassId: (classId: string) => void;
  setFilterStatus: (status: string) => void;
  setSelectedExam: (id: string | null) => void;

  fetchExams: () => Promise<void>;
  fetchSchedules: () => Promise<void>;
  addExam: (exam: Omit<Exam, 'id'>) => Promise<Exam>;
  updateExam: (id: string, updatedExam: Partial<Exam>) => Promise<void>;
  deleteExam: (id: string) => Promise<void>;

  getExamById: (id: string) => Exam | undefined;
  getScheduleByExamId: (examId: string) => ExamSchedule | undefined;
  saveSchedule: (examId: string, classId: string, slots: ExamScheduleSlot[]) => Promise<void>;
}

export const useExamStore = create<ExamState>((set, get) => ({
  exams: [],
  schedules: [],
  isLoading: false,
  error: null,
  selectedExamId: null,
  searchQuery: '',
  filterClassId: 'all',
  filterStatus: 'all',

  setSearchQuery: (query) => set({ searchQuery: query }),
  setFilterClassId: (classId) => set({ filterClassId: classId }),
  setFilterStatus: (status) => set({ filterStatus: status }),
  setSelectedExam: (id) => set({ selectedExamId: id }),

  fetchExams: async () => {
    set({ isLoading: true, error: null });
    try {
      const exams = await examService.getExams();
      set({ exams, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch exams', isLoading: false });
    }
  },

  fetchSchedules: async () => {
    set({ isLoading: true, error: null });
    try {
      const schedules = await examService.getSchedules();
      set({ schedules, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch schedules', isLoading: false });
    }
  },

  addExam: async (exam) => {
    set({ isLoading: true, error: null });
    try {
      const newExam = await examService.createExam(exam);
      set((state) => ({
        exams: [newExam, ...state.exams],
        isLoading: false,
      }));
      return newExam;
    } catch (err: any) {
      set({ error: err.message || 'Failed to add exam', isLoading: false });
      throw err;
    }
  },

  updateExam: async (id, updatedExam) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await examService.updateExam(id, updatedExam);
      set((state) => ({
        exams: state.exams.map((ex) => (ex.id === id ? updated : ex)),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to update exam', isLoading: false });
      throw err;
    }
  },

  deleteExam: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await examService.deleteExam(id);
      set((state) => ({
        exams: state.exams.filter((ex) => ex.id !== id),
        schedules: state.schedules.filter((sch) => sch.examId !== id),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to delete exam', isLoading: false });
      throw err;
    }
  },

  getExamById: (id) => {
    return get().exams.find((ex) => ex.id === id);
  },

  getScheduleByExamId: (examId) => {
    return get().schedules.find((sch) => sch.examId === examId);
  },

  saveSchedule: async (examId, classId, slots) => {
    set({ isLoading: true, error: null });
    try {
      const updatedSchedule = await examService.saveSchedule(examId, classId, slots);
      set((state) => {
        const clean = state.schedules.filter((sch) => sch.examId !== examId);
        return {
          schedules: [...clean, updatedSchedule],
          isLoading: false
        };
      });
    } catch (err: any) {
      set({ error: err.message || 'Failed to save schedule', isLoading: false });
      throw err;
    }
  },
}));

export default useExamStore;
