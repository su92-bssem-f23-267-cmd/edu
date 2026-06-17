'use client';

import React from 'react';
import Link from 'next/link';
import { useTimetableStore } from '@/store/timetableStore';
import { useAuthStore } from '@/store/authStore';
import { TimetableGrid } from '@/components/timetable/timetable-grid';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, Info } from 'lucide-react';

export default function TeacherTimetablePage() {
  const { user } = useAuthStore();
  const { timetable } = useTimetableStore();

  const teacherId = user?.id || 'usr_3';

  // Get timetable entries for this teacher
  const teacherTimetable = timetable.filter(
    (entry) => entry.teacherId === teacherId
  );

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-100 pb-5 dark:border-slate-800">
        <Link href="/dashboard/teacher/attendance" passHref>
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full border border-slate-100 bg-white/50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/50">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <span className="text-3xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Teacher Panel</span>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none mt-0.5">
            Teaching Schedule Timetable
          </h1>
        </div>
      </div>

      {/* Main Weekly Schedule Grid */}
      <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
        <CardHeader className="pb-3">
          <CardTitle className="text-md font-bold text-slate-850 dark:text-slate-100 flex items-center gap-1.5">
            <Calendar className="h-4.5 w-4.5 text-blue-500" />
            Weekly Period Slots
          </CardTitle>
          <CardDescription className="text-2xs text-slate-500">
            Below is your weekly teaching schedule. Columns are shown side-by-side on desktop.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {teacherTimetable.length > 0 ? (
            <TimetableGrid
              entries={teacherTimetable}
              role="TEACHER"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-slate-200 rounded-2xl bg-white/40 dark:border-slate-800 dark:bg-slate-950/40">
              <Calendar className="h-10 w-10 text-slate-300 mb-2" />
              <h5 className="font-extrabold text-slate-700 dark:text-slate-350 text-sm">No Timetable Periods Configured</h5>
              <p className="text-xs text-slate-400 max-w-sm mt-1">
                You do not have any teaching periods scheduled. Please contact the administrator to assign calendar classes to your profile.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
