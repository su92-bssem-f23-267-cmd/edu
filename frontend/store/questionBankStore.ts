import { create } from 'zustand';
import { Question } from '../types/exam';
import { questionBankService } from '../services/questionBank.service';

interface QuestionBankState {
  questions: Question[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  filterSubjectId: string;
  filterDifficulty: string;
  filterType: string;

  setSearchQuery: (query: string) => void;
  setFilterSubjectId: (subjectId: string) => void;
  setFilterDifficulty: (difficulty: string) => void;
  setFilterType: (type: string) => void;

  fetchQuestions: () => Promise<void>;
  addQuestion: (question: Omit<Question, 'id' | 'createdAt'>) => Promise<void>;
  updateQuestion: (id: string, updatedQuestion: Partial<Question>) => Promise<void>;
  deleteQuestion: (id: string) => Promise<void>;
  getQuestionById: (id: string) => Question | undefined;
}

export const useQuestionBankStore = create<QuestionBankState>((set, get) => ({
  questions: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  filterSubjectId: 'all',
  filterDifficulty: 'all',
  filterType: 'all',

  setSearchQuery: (query) => set({ searchQuery: query }),
  setFilterSubjectId: (subjectId) => set({ filterSubjectId: subjectId }),
  setFilterDifficulty: (difficulty) => set({ filterDifficulty: difficulty }),
  setFilterType: (type) => set({ filterType: type }),

  fetchQuestions: async () => {
    set({ isLoading: true, error: null });
    try {
      const questions = await questionBankService.getQuestions();
      set({ questions, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch questions', isLoading: false });
    }
  },

  addQuestion: async (question) => {
    set({ isLoading: true, error: null });
    try {
      const newQuestion = await questionBankService.createQuestion(question);
      set((state) => ({
        questions: [newQuestion, ...state.questions],
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to add question', isLoading: false });
      throw err;
    }
  },

  updateQuestion: async (id, updatedQuestion) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await questionBankService.updateQuestion(id, updatedQuestion);
      set((state) => ({
        questions: state.questions.map((q) => (q.id === id ? updated : q)),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to update question', isLoading: false });
      throw err;
    }
  },

  deleteQuestion: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await questionBankService.deleteQuestion(id);
      set((state) => ({
        questions: state.questions.filter((q) => q.id !== id),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to delete question', isLoading: false });
      throw err;
    }
  },

  getQuestionById: (id) => {
    return get().questions.find((q) => q.id === id);
  },
}));

export default useQuestionBankStore;
