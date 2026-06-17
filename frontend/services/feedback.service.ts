import apiClient from '../lib/api';
import { FeedbackEntry } from '../types/settings';

export const feedbackService = {
  async getFeedbacks(): Promise<FeedbackEntry[]> {
    const response = await apiClient.get('/feedbacks');
    return response.data;
  },

  async addFeedback(entry: Omit<FeedbackEntry, 'id' | 'createdAt'>): Promise<FeedbackEntry> {
    const response = await apiClient.post('/feedbacks', entry);
    return response.data;
  }
};

export default feedbackService;
