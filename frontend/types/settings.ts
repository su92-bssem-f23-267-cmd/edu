export interface UserSettings {
  language: string;
  timezone: string;
  dateFormat: string;
  emailNotifications: boolean;
  smsNotifications: boolean;
  pushNotifications: boolean;
  theme: 'light' | 'dark' | 'system';
  fontScaling: 100 | 110 | 120;
  reduceMotion: boolean;
  dataVisibility: 'Public' | 'Private' | 'Institutional';
  activityStatus: boolean;
}

export interface FeedbackEntry {
  id: string;
  userRole: string;
  userName: string;
  category: 'Bug Report' | 'Feature Request' | 'Usability' | 'General Suggestion';
  rating: number; // 1 to 5 stars
  description: string;
  screenshotUrl?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userEmail: string;
  userName: string;
  role: string;
  action: string;
  module: 'Academic' | 'Attendance' | 'Timetable' | 'Examination' | 'Settings' | 'Auth';
  timestamp: string;
  status: 'Success' | 'Failure';
  ipAddress: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'Authentication' | 'Attendance' | 'Exams' | 'Fees' | 'Notifications' | 'General';
}
