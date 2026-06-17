'use client';
/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps, @typescript-eslint/no-unused-vars */

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { useParentStore } from '@/store/parentStore';
import { useStudentStore } from '@/store/studentStore';
import { useClassStore } from '@/store/classStore';
import { useTeacherStore } from '@/store/teacherStore';
import { useTimetableStore } from '@/store/timetableStore';
import { TimetableGrid } from '@/components/timetable/timetable-grid';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Calendar, Users, BookOpen, User } from 'lucide-react';

export default function ParentTimetablePage() {
  const { selectedChild } = useParentStore();
  const { classes } = useClassStore();
  const { teachers } = useTeacherStore();
  const { timetable } = useTimetableStore();

  const selectedChildId = selectedChild?.id || '';

  const childObj = selectedChild || undefined;
  const classId = childObj?.classId || '';
  const myClassObj = classes.find((c) => c.id === classId);
  const classTeacher = myClassObj ? teachers.find((t) => t.id === myClassObj.classTeacherId) : null;

  // Get timetable entries for the child's class
  const classTimetable = timetable.filter(
    (entry) => entry.classId === classId
  );

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-100 pb-5 dark:border-slate-800">
        <Link href="/dashboard/parent" passHref>
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full border border-slate-100 bg-white/50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/50">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <span className="text-3xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Parent Portal</span>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none mt-0.5">
            Children Schedules
          </h1>
        </div>
      </div>
      {selectedChildId ? (
        <div className="space-y-6">
          {/* Metadata banner */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-950">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="rounded-lg bg-blue-50 p-2 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-3xs font-bold text-slate-400 uppercase">Child Enrolled Class</span>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {myClassObj ? `${myClassObj.name} - Section ${myClassObj.section}` : 'N/A'}
                  </h4>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-950">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="rounded-lg bg-indigo-50 p-2 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-3xs font-bold text-slate-400 uppercase">Assigned Class Teacher</span>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {classTeacher ? classTeacher.name : 'Unassigned'}
                  </h4>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Timetable schedule grid */}
          <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
            <CardHeader className="pb-3">
              <CardTitle className="text-md font-bold text-slate-850 dark:text-slate-100 flex items-center gap-1.5">
                <Calendar className="h-4.5 w-4.5 text-blue-500" />
                Weekly Period Schedule
              </CardTitle>
              <CardDescription className="text-2xs text-slate-500">
                Weekly calendar class slot matrix. Toggle tabs on mobile screen layout to navigate weekdays.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {classTimetable.length > 0 ? (
                <TimetableGrid
                  entries={classTimetable}
                  role="PARENT"
                />
              ) : (
                <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-slate-200 rounded-2xl bg-white/45 dark:border-slate-800 dark:bg-slate-950/45 text-slate-400 text-xs">
                  No scheduled lessons found for this class.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="p-12 text-center text-slate-400 text-xs border border-slate-100 dark:border-slate-800">
          No children registered under this profile.
        </Card>
      )}
    </div>
  );
}
