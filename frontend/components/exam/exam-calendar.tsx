import React from 'react';
import dynamic from 'next/dynamic';
import { ExamScheduleSlot } from '@/types/exam';
import { SchoolEvent } from '@/types/attendance';

// Lazy-load the base CalendarWidget component to prevent SSR hydration errors
const CalendarWidget = dynamic(
  () => import('@/components/calendar/calendar-widget').then((mod) => mod.CalendarWidget),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[500px] w-full items-center justify-center bg-slate-50/50 rounded-2xl animate-pulse dark:bg-slate-900/20 border border-slate-100 dark:border-slate-800">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-400">Loading Calendar Engine...</p>
        </div>
      </div>
    ),
  }
);

interface ExamCalendarProps {
  slots: ExamScheduleSlot[];
  examTitle: string;
}

export const ExamCalendar: React.FC<ExamCalendarProps> = ({ slots, examTitle }) => {
  // Map exam slots to school events
  const calendarEvents: SchoolEvent[] = slots.map((slot, index) => {
    // Generate dates matching slot date
    const dateStr = slot.examDate; // format: YYYY-MM-DD
    
    // Parse times to format correct ISO ranges for start/end
    let startHour = '09:00:00';
    let endHour = '12:00:00';

    if (slot.startTime.includes('PM')) {
      const hours = parseInt(slot.startTime.split(':')[0]);
      startHour = `${hours === 12 ? 12 : hours + 12}:00:00`;
    } else {
      const hours = parseInt(slot.startTime.split(':')[0]);
      startHour = `${hours < 10 ? '0' + hours : hours}:00:00`;
    }

    if (slot.endTime.includes('PM')) {
      const hours = parseInt(slot.endTime.split(':')[0]);
      endHour = `${hours === 12 ? 12 : hours + 12}:00:00`;
    } else {
      const hours = parseInt(slot.endTime.split(':')[0]);
      endHour = `${hours < 10 ? '0' + hours : hours}:00:00`;
    }

    return {
      id: `exam-slot-${index}-${slot.subjectName}`,
      title: `${slot.subjectName} Exam`,
      start: `${dateStr}T${startHour}`,
      end: `${dateStr}T${endHour}`,
      type: 'exam',
      color: '#EF4444', // Red color code for Exams
      extendedProps: {
        description: `Invigilator assigned: ${slot.invigilatorName}. Duration: ${slot.startTime} to ${slot.endTime}.`,
        classroom: slot.venue,
      },
    };
  });

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100/50 text-xs text-slate-700 dark:bg-blue-950/10 dark:border-blue-900/30 dark:text-slate-350">
        <span className="font-bold text-blue-600 dark:text-blue-400">Interactive View:</span> Below is the examination calendar schedule for <span className="font-bold">{examTitle}</span>. Click on any exam entry to view venue halls and invigilator details.
      </div>
      <CalendarWidget events={calendarEvents} />
    </div>
  );
};

export default ExamCalendar;
