'use client';

import React, { useState } from 'react';
import { TimetableEntry, DayOfWeek } from '@/types/attendance';
import { ScheduleCard } from './schedule-card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TimetableGridProps {
  entries: TimetableEntry[];
  role?: 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';
  onDelete?: (id: string) => void;
}

const WEEKDAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export const TimetableGrid: React.FC<TimetableGridProps> = ({
  entries,
  role = 'STUDENT',
  onDelete,
}) => {
  const [activeTab, setActiveTab] = useState<DayOfWeek>('Monday');

  // Group entries by day
  const getEntriesForDay = (day: DayOfWeek) => {
    return entries
      .filter((entry) => entry.day.toLowerCase() === day.toLowerCase())
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  return (
    <div className="w-full space-y-4">
      {/* Mobile Weekday Selector Tabs (Hidden on MD screens) */}
      <div className="flex w-full items-center gap-1.5 overflow-x-auto pb-1 md:hidden no-scrollbar">
        {WEEKDAYS.map((day) => {
          const dayShort = day.substring(0, 3);
          const hasClasses = getEntriesForDay(day).length > 0;
          return (
            <Button
              key={day}
              type="button"
              variant="outline"
              onClick={() => setActiveTab(day)}
              className={cn(
                'relative flex-1 text-xs py-1.5 h-8 font-semibold rounded-lg shrink-0 border border-slate-100 transition-all duration-300 dark:border-slate-800',
                activeTab === day
                  ? 'bg-blue-600 border-blue-600 text-white shadow-sm dark:bg-blue-600 dark:border-blue-600 dark:text-white'
                  : 'bg-white/50 text-slate-600 dark:bg-slate-950/40 dark:text-slate-400'
              )}
            >
              <span>{dayShort}</span>
              {hasClasses && (
                <span className={cn(
                  'absolute top-1 right-1 w-1.5 h-1.5 rounded-full',
                  activeTab === day ? 'bg-white' : 'bg-blue-500'
                )} />
              )}
            </Button>
          );
        })}
      </div>

      {/* Mobile Card List View (Visible only on small devices) */}
      <div className="block space-y-3 md:hidden">
        {getEntriesForDay(activeTab).length > 0 ? (
          <div className="space-y-3">
            {getEntriesForDay(activeTab).map((entry) => (
              <ScheduleCard
                key={entry.id}
                entry={entry}
                role={role}
                onDelete={onDelete}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-8 rounded-2xl border border-dashed border-slate-200 bg-white/40 dark:border-slate-800 dark:bg-slate-950/40 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400 mb-2"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/><path d="m9 16 2 2 4-4"/></svg>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              No classes scheduled for {activeTab}
            </p>
          </div>
        )}
      </div>

      {/* Desktop Weekly Column Grid (Hidden on mobile) */}
      <div className="hidden grid-cols-5 gap-4 md:grid">
        {WEEKDAYS.map((day) => {
          const dayEntries = getEntriesForDay(day);
          return (
            <div key={day} className="flex flex-col gap-3">
              {/* Day Header */}
              <div className="border-b border-slate-100 pb-2 dark:border-slate-800 text-center">
                <h6 className="font-bold text-slate-700 dark:text-slate-350 text-xs">
                  {day}
                </h6>
                <span className="text-3xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  {dayEntries.length} {dayEntries.length === 1 ? 'Period' : 'Periods'}
                </span>
              </div>

              {/* Day Period Cards */}
              <div className="flex flex-col gap-3 min-h-[350px] rounded-xl bg-slate-50/50 p-2 dark:bg-slate-900/10 border border-slate-100/30 dark:border-slate-800/10">
                {dayEntries.length > 0 ? (
                  dayEntries.map((entry) => (
                    <ScheduleCard
                      key={entry.id}
                      entry={entry}
                      role={role}
                      onDelete={onDelete}
                    />
                  ))
                ) : (
                  <div className="flex h-full items-center justify-center text-center p-2">
                    <span className="text-3xs text-slate-400 leading-normal">
                      No schedule entries
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TimetableGrid;
