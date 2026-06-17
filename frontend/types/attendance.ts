export type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Excused';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  remarks?: string;
}

export type LeaveType = 'Sick' | 'Casual' | 'Medical' | 'Other';
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export interface LeaveRequest {
  id: string;
  requesterId: string; // references Student.id or Teacher.id or Parent.id
  requesterName: string;
  requesterRole: 'TEACHER' | 'STUDENT' | 'PARENT';
  studentId?: string; // set only when requester is a parent requesting on behalf of a child student
  studentName?: string;
  leaveType: LeaveType;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  reason: string;
  status: LeaveStatus;
  emergencyContact: string;
  supportingDocumentUrl?: string;
  createdAt: string; // Date string
  denialReason?: string; // admin rejection notes
}

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface TimetableEntry {
  id: string;
  classId: string; // references Class.id
  subjectId: string; // references Subject.id
  teacherId: string; // references Teacher.id
  day: DayOfWeek;
  startTime: string; // HH:MM (24-hour format)
  endTime: string; // HH:MM (24-hour format)
  classroom: string; // Room name or number
}

export interface SchoolEvent {
  id: string;
  title: string;
  start: string; // ISO DateTime string or Date string
  end?: string; // ISO DateTime string or Date string
  type: 'class' | 'exam' | 'event' | 'holiday' | 'leave';
  color?: string;
  classNames?: string[];
  extendedProps?: {
    classId?: string;
    subjectId?: string;
    teacherId?: string;
    leaveId?: string;
    description?: string;
    classroom?: string;
  };
}

