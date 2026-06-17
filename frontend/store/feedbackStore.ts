import { create } from 'zustand';
import { FeedbackEntry } from '../types/settings';
import { feedbackService } from '../services/feedback.service';

interface FeedbackState {
  feedbacks: FeedbackEntry[];
  isLoading: boolean;
  error: string | null;
  fetchFeedbacks: () => Promise<void>;
  addFeedback: (entry: Omit<FeedbackEntry, 'id' | 'createdAt'>) => Promise<void>;
}

export const useFeedbackStore = create<FeedbackState>((set) => ({
  feedbacks: [],
  isLoading: false,
  error: null,

  fetchFeedbacks: async () => {
    set({ isLoading: true, error: null });
    try {
      const feedbacks = await feedbackService.getFeedbacks();
      set({ feedbacks, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch feedback list', isLoading: false });
    }
  },

  addFeedback: async (entry) => {
    set({ isLoading: true, error: null });
    try {
      const newEntry = await feedbackService.addFeedback(entry);
      set((state) => ({
        feedbacks: [newEntry, ...state.feedbacks],
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to submit feedback', isLoading: false });
      throw err;
    }
  },
}));

export default useFeedbackStore;
