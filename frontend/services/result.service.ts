import apiClient from '../lib/api';
import { StudentResult, ExamMarksSubmission } from '../types/exam';

export const resultService = {
  async getResults(): Promise<StudentResult[]> {
    const response = await apiClient.get('/results');
    return response.data;
  },

  async getSubmissions(): Promise<ExamMarksSubmission[]> {
    const response = await apiClient.get('/results/submissions');
    return response.data;
  },

  async submitMarks(submission: Omit<ExamMarksSubmission, 'id' | 'submittedAt'>): Promise<ExamMarksSubmission> {
    const response = await apiClient.post('/results/submit', submission);
    return response.data;
  },

  async publishResult(examId: string, classId: string): Promise<void> {
    await apiClient.post('/results/publish', { examId, classId });
  },

  async unpublishResult(examId: string, classId: string): Promise<void> {
    await apiClient.post('/results/unpublish', { examId, classId });
  }
};

export default resultService;
