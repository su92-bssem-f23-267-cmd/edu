'use client';

import React from 'react';
import { CalendarWidget } from '@/components/calendar/calendar-widget';
import { useCalendarStore } from '@/store/calendarStore';
import { useTimetableStore } from '@/store/timetableStore';
import { useLeaveStore } from '@/store/leaveStore';
import { PageHeader } from '@/components/ui/page-header';

export default function CalendarPage() {
  const { compileAllEvents } = useCalendarStore();
  const { timetable } = useTimetableStore();
  const { leaves } = useLeaveStore();

  const allEvents = compileAllEvents(timetable, leaves);

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-4 md:px-0 pb-12">
      <PageHeader
        title="Interactive Institute Calendar"
        description="Monitor active cohort lectures, midterms scheduling, approved leaves, and holiday blockouts."
      />

      <div className="bg-white/70 border border-slate-100/80 rounded-3xl shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 p-4">
        <CalendarWidget events={allEvents} />
      </div>
    </div>
  );
}
