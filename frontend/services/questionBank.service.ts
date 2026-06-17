import apiClient from '../lib/api';
import { Question } from '../types/exam';

export const questionBankService = {
  async getQuestions(): Promise<Question[]> {
    const response = await apiClient.get('/questions');
    return response.data;
  },

  async getQuestionById(id: string): Promise<Question> {
    const response = await apiClient.get(`/questions/${id}`);
    return response.data;
  },

  async createQuestion(question: Omit<Question, 'id' | 'createdAt'>): Promise<Question> {
    const response = await apiClient.post('/questions', question);
    return response.data;
  },

  async updateQuestion(id: string, question: Partial<Question>): Promise<Question> {
    const response = await apiClient.put(`/questions/${id}`, question);
    return response.data;
  },

  async deleteQuestion(id: string): Promise<void> {
    await apiClient.delete(`/questions/${id}`);
  }
};

export default questionBankService;
