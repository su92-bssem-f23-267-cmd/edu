import { create } from 'zustand';
import { SchoolEvent, TimetableEntry, LeaveRequest } from '../types/attendance';
import { useSubjectStore } from './subjectStore';

interface CalendarState {
  events: SchoolEvent[];
  selectedEventId: string | null;

  setSelectedEventId: (id: string | null) => void;
  addEvent: (event: Omit<SchoolEvent, 'id'>) => void;
  deleteEvent: (id: string) => void;
  
  // Compiles static events (exams, holidays) with dynamic events (classes, approved leaves)
  compileAllEvents: (timetable: TimetableEntry[], leaves: LeaveRequest[]) => SchoolEvent[];
}

const MOCK_EVENTS: SchoolEvent[] = [
  {
    id: 'evt_1',
    title: 'Midterm Physics Exam',
    start: '2026-06-16T10:00:00',
    end: '2026-06-16T12:30:00',
    type: 'exam',
    color: '#E11D48', // Crimson Red
    classNames: ['fc-event-exam'],
    extendedProps: {
      classroom: 'Lab Room A',
      description: 'Covers kinematics, circular motion, and classical mechanics.'
    }
  },
  {
    id: 'evt_2',
    title: 'Summer Solstice Holiday',
    start: '2026-06-21',
    type: 'holiday',
    color: '#059669', // Emerald Green
    classNames: ['fc-event-holiday'],
    extendedProps: {
      description: 'Institute closed for Summer Solstice holiday.'
    }
  },
  {
    id: 'evt_3',
    title: 'Parent-Teacher Conference',
    start: '2026-06-18T14:00:00',
    end: '2026-06-18T17:00:00',
    type: 'event',
    color: '#4F46E5', // Indigo
    classNames: ['fc-event-event'],
    extendedProps: {
      classroom: 'Conference Hall',
      description: 'Review of Phase 3 cohort report cards.'
    }
  },
  {
    id: 'evt_4',
    title: 'EduPulse Tech Exhibition',
    start: '2026-06-25T09:00:00',
    end: '2026-06-25T16:00:00',
    type: 'event',
    color: '#8B5CF6', // Purple
    classNames: ['fc-event-event'],
    extendedProps: {
      classroom: 'Main Auditorium',
      description: 'Displaying final year student science and software prototypes.'
    }
  }
];

// Helper to find dates of a weekday in June 2026
function getDatesForWeekday(dayName: string): string[] {
  const weekdays: Record<string, number> = {
    'Sunday': 0, 'Monday': 1, 'Tuesday': 2, 'Wednesday': 3, 'Thursday': 4, 'Friday': 5, 'Saturday': 6
  };
  const targetDay = weekdays[dayName];
  const dates: string[] = [];
  
  // Loop June 2026 (Month 5 in JS since 0-indexed)
  const date = new Date(2026, 5, 1);
  while (date.getMonth() === 5) {
    if (date.getDay() === targetDay) {
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      dates.push(`${yyyy}-${mm}-${dd}`);
    }
    date.setDate(date.getDate() + 1);
  }
  return dates;
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  events: MOCK_EVENTS,
  selectedEventId: null,

  setSelectedEventId: (id) => set({ selectedEventId: id }),

  addEvent: (event) => {
    const newEvent: SchoolEvent = {
      ...event,
      id: `evt_${Date.now()}`
    };
    set((state) => ({
      events: [...state.events, newEvent]
    }));
  },

  deleteEvent: (id) => {
    set((state) => ({
      events: state.events.filter((evt) => evt.id !== id)
    }));
  },

  compileAllEvents: (timetable, leaves) => {
    const baseEvents = get().events;
    const compiled: SchoolEvent[] = [...baseEvents];

    // Fetch subjects list to map subjectId to subject code/short name
    const subjects = useSubjectStore.getState().subjects;
    const subjectMap = new Map(subjects.map((s) => [s.id, s]));

    // 1. Generate calendar periods from timetable slots for June 2026
    timetable.forEach((entry) => {
      const dates = getDatesForWeekday(entry.day);
      const subject = subjectMap.get(entry.subjectId);
      const subjectCode = subject ? subject.code : 'Class';
      const room = entry.classroom.replace('Room ', 'Rm ');
      const title = `${subjectCode} (${room})`;

      dates.forEach((dateStr) => {
        compiled.push({
          id: `tt_evt_${entry.id}_${dateStr}`,
          title: title,
          start: `${dateStr}T${entry.startTime}:00`,
          end: `${dateStr}T${entry.endTime}:00`,
          type: 'class',
          color: '#2563EB', // Primary Blue
          classNames: ['fc-event-class'],
          extendedProps: {
            classId: entry.classId,
            subjectId: entry.subjectId,
            teacherId: entry.teacherId,
            classroom: entry.classroom,
            description: `Lecture period slot: ${entry.startTime} - ${entry.endTime}`
          }
        });
      });
    });

    // 2. Generate calendar blocks for approved leaves
    leaves.forEach((leave) => {
      if (leave.status === 'Approved') {
        compiled.push({
          id: `leave_evt_${leave.id}`,
          title: `${leave.requesterName} (Leave)`,
          start: leave.startDate,
          end: leave.endDate === leave.startDate ? leave.endDate : `${leave.endDate}T23:59:59`,
          type: 'leave',
          color: '#F59E0B', // Amber
          classNames: ['fc-event-leave'],
          extendedProps: {
            leaveId: leave.id,
            description: `Reason: ${leave.reason}`
          }
        });
      }
    });

    return compiled;
  }
}));

export default useCalendarStore;
