import { create } from 'zustand';
import { StudentResult, ExamMarksSubmission } from '../types/exam';
import { resultService } from '../services/result.service';

interface ResultState {
  results: StudentResult[];
  submissions: ExamMarksSubmission[];
  isLoading: boolean;
  error: string | null;
  selectedExamId: string | null;
  selectedClassId: string | null;
  selectedSubjectId: string | null;

  setSelectedExamId: (examId: string | null) => void;
  setSelectedClassId: (classId: string | null) => void;
  setSelectedSubjectId: (subjectId: string | null) => void;

  fetchResults: () => Promise<void>;
  fetchSubmissions: () => Promise<void>;
  submitMarks: (submission: Omit<ExamMarksSubmission, 'id' | 'submittedAt'>) => Promise<void>;
  publishResult: (examId: string, classId: string) => Promise<void>;
  unpublishResult: (examId: string, classId: string) => Promise<void>;

  getResultsByStudentId: (studentId: string) => StudentResult[];
  getResultsByExamId: (examId: string) => StudentResult[];
  getResultsByExamAndClass: (examId: string, classId: string) => StudentResult[];
  getMeritList: (examId: string, classId: string) => StudentResult[];
  getSubmissionRoster: (examId: string, classId: string, subjectId: string) => ExamMarksSubmission | undefined;
}

export const useResultStore = create<ResultState>((set, get) => ({
  results: [],
  submissions: [],
  isLoading: false,
  error: null,
  selectedExamId: null,
  selectedClassId: null,
  selectedSubjectId: null,

  setSelectedExamId: (examId) => set({ selectedExamId: examId }),
  setSelectedClassId: (classId) => set({ selectedClassId: classId }),
  setSelectedSubjectId: (subjectId) => set({ selectedSubjectId: subjectId }),

  fetchResults: async () => {
    set({ isLoading: true, error: null });
    try {
      const results = await resultService.getResults();
      set({ results, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch results', isLoading: false });
    }
  },

  fetchSubmissions: async () => {
    set({ isLoading: true, error: null });
    try {
      const submissions = await resultService.getSubmissions();
      set({ submissions, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch submissions', isLoading: false });
    }
  },

  submitMarks: async (submission) => {
    set({ isLoading: true, error: null });
    try {
      await resultService.submitMarks(submission);
      const results = await resultService.getResults();
      const submissions = await resultService.getSubmissions();
      set({ results, submissions, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to submit marks', isLoading: false });
      throw err;
    }
  },

  publishResult: async (examId, classId) => {
    set({ isLoading: true, error: null });
    try {
      await resultService.publishResult(examId, classId);
      set((state) => ({
        results: state.results.map((r) =>
          r.examId === examId && r.classId === classId
            ? { ...r, isPublished: true, publishedAt: new Date().toISOString() }
            : r
        ),
        isLoading: false
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to publish result', isLoading: false });
      throw err;
    }
  },

  unpublishResult: async (examId, classId) => {
    set({ isLoading: true, error: null });
    try {
      await resultService.unpublishResult(examId, classId);
      set((state) => ({
        results: state.results.map((r) =>
          r.examId === examId && r.classId === classId ? { ...r, isPublished: false } : r
        ),
        isLoading: false
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to unpublish result', isLoading: false });
      throw err;
    }
  },

  getResultsByStudentId: (studentId) => {
    return get().results.filter((r) => r.studentId === studentId && r.isPublished);
  },

  getResultsByExamId: (examId) => {
    return get().results.filter((r) => r.examId === examId);
  },

  getResultsByExamAndClass: (examId, classId) => {
    return get().results.filter((r) => r.examId === examId && r.classId === classId);
  },

  getMeritList: (examId, classId) => {
    const list = get().results.filter(
      (r) => r.examId === examId && r.classId === classId && r.isPublished
    );
    return [...list].sort((a, b) => b.percentage - a.percentage);
  },

  getSubmissionRoster: (examId, classId, subjectId) => {
    return get().submissions.find(
      (sub) => sub.examId === examId && sub.classId === classId && sub.subjectId === subjectId
    );
  },
}));

export default useResultStore;
