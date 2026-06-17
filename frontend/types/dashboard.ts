export interface ActivityLog {
  id: string;
  user: string;
  action: string;
  target: string;
  time: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  type: 'exam' | 'event' | 'holiday' | 'meeting';
  date: string;
  time?: string;
  location?: string;
}

export interface TodayClass {
  id: string;
  subject: string;
  classRoom: string;
  time: string;
  enrolledStudentsCount: number;
}

export type ChartDataPoint = Record<string, string | number | boolean>;
export type PieDataPoint = { name: string; value: number };
