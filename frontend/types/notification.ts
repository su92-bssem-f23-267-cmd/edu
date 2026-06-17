export type NotificationCategory = 'general' | 'exams' | 'fees' | 'classes';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  createdAt: string;
  isRead: boolean;
}

export interface NotificationFilter {
  category: string;
  query: string;
}
