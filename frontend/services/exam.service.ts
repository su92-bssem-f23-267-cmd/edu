import apiClient from '../lib/api';
import { Exam, ExamSchedule, ExamScheduleSlot } from '../types/exam';

export const examService = {
  async getExams(): Promise<Exam[]> {
    const response = await apiClient.get('/exams');
    return response.data;
  },

  async createExam(exam: Omit<Exam, 'id'>): Promise<Exam> {
    const response = await apiClient.post('/exams', exam);
    return response.data;
  },

  async updateExam(id: string, exam: Partial<Exam>): Promise<Exam> {
    const response = await apiClient.put(`/exams/${id}`, exam);
    return response.data;
  },

  async deleteExam(id: string): Promise<void> {
    await apiClient.delete(`/exams/${id}`);
  },

  async getSchedules(): Promise<ExamSchedule[]> {
    const response = await apiClient.get('/exam-schedules');
    return response.data;
  },

  async saveSchedule(examId: string, classId: string, slots: ExamScheduleSlot[]): Promise<ExamSchedule> {
    const response = await apiClient.post(`/exams/${examId}/schedule`, { classId, slots });
    return response.data;
  }
};

export default examService;
