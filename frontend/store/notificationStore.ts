import { create } from 'zustand';
import { notificationService } from '../services/notification.service';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: 'general' | 'exams' | 'fees' | 'holidays';
  createdAt: string;
  isRead: boolean;
}

interface NotificationState {
  notifications: NotificationItem[];
  isLoading: boolean;
  error: string | null;
  filterCategory: string;
  searchQuery: string;
  
  fetchNotifications: () => Promise<void>;
  addNotification: (notification: Omit<NotificationItem, 'id' | 'createdAt' | 'isRead'>) => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  setFilterCategory: (category: string) => void;
  setSearchQuery: (query: string) => void;
  getUnreadCount: () => number;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  isLoading: false,
  error: null,
  filterCategory: 'all',
  searchQuery: '',

  fetchNotifications: async () => {
    set({ isLoading: true, error: null });
    try {
      const notifications = await notificationService.getNotifications();
      set({ notifications, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch notifications', isLoading: false });
    }
  },

  addNotification: async (notification) => {
    set({ isLoading: true, error: null });
    try {
      const newItem = await notificationService.createNotification(notification);
      set((state) => ({
        notifications: [newItem, ...state.notifications],
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to add notification', isLoading: false });
      throw err;
    }
  },

  markAsRead: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await notificationService.markAsRead(id);
      set((state) => ({
        notifications: state.notifications.map((notif) =>
          notif.id === id ? { ...notif, isRead: true } : notif
        ),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to mark notification as read', isLoading: false });
      throw err;
    }
  },

  markAllAsRead: async () => {
    set({ isLoading: true, error: null });
    try {
      await notificationService.markAllAsRead();
      set((state) => ({
        notifications: state.notifications.map((notif) => ({ ...notif, isRead: true })),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to mark all notifications as read', isLoading: false });
      throw err;
    }
  },

  deleteNotification: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await notificationService.deleteNotification(id);
      set((state) => ({
        notifications: state.notifications.filter((notif) => notif.id !== id),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to delete notification', isLoading: false });
      throw err;
    }
  },

  setFilterCategory: (category) => set({ filterCategory: category }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  getUnreadCount: () => {
    return get().notifications.filter((notif) => !notif.isRead).length;
  },
}));

export default useNotificationStore;
