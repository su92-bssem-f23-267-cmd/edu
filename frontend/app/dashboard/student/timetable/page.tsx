'use client';

import React from 'react';
import Link from 'next/link';
import { useTimetableStore } from '@/store/timetableStore';
import { useAuthStore } from '@/store/authStore';
import { useStudentStore } from '@/store/studentStore';
import { useClassStore } from '@/store/classStore';
import { useTeacherStore } from '@/store/teacherStore';
import { TimetableGrid } from '@/components/timetable/timetable-grid';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, User, BookOpen } from 'lucide-react';

export default function StudentTimetablePage() {
  const { user } = useAuthStore();
  const { timetable } = useTimetableStore();
  const { getStudentById } = useStudentStore();
  const { getClassById } = useClassStore();
  const { getTeacherById } = useTeacherStore();

  const studentId = user?.id || 'usr_4';
  const student = getStudentById(studentId);
  
  const classId = student?.classId || 'class_2';
  const myClassObj = getClassById(classId);

  const classTeacher = myClassObj ? getTeacherById(myClassObj.classTeacherId) : null;

  // Get timetable entries for this student's class
  const classTimetable = timetable.filter(
    (entry) => entry.classId === classId
  );

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-100 pb-5 dark:border-slate-800">
        <Link href="/dashboard/student" passHref>
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full border border-slate-100 bg-white/50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/50">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <span className="text-3xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Student Panel</span>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none mt-0.5">
            My Cohort Schedule
          </h1>
        </div>
      </div>

      {/* Cohort metadata banner */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-950">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <span className="text-3xs font-bold text-slate-400 uppercase">Enrolled Cohort</span>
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
              <span className="text-3xs font-bold text-slate-400 uppercase">Class Teacher</span>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                {classTeacher ? classTeacher.name : 'Unassigned'}
              </h4>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Weekly Schedule Grid */}
      <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
        <CardHeader className="pb-3">
          <CardTitle className="text-md font-bold text-slate-850 dark:text-slate-100 flex items-center gap-1.5">
            <Calendar className="h-4.5 w-4.5 text-blue-500" />
            Cohort Weekly Timeline
          </CardTitle>
          <CardDescription className="text-2xs text-slate-500">
            Below is your weekly class schedule. Switch tabs on mobile to browse different days.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {classTimetable.length > 0 ? (
            <TimetableGrid
              entries={classTimetable}
              role="STUDENT"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-slate-200 rounded-2xl bg-white/40 dark:border-slate-800 dark:bg-slate-950/40">
              <Calendar className="h-10 w-10 text-slate-350 mb-2" />
              <h5 className="font-extrabold text-slate-700 dark:text-slate-350 text-sm">No Timetable Scheduled</h5>
              <p className="text-xs text-slate-400 max-w-sm mt-1">
                There are no scheduled lessons logged for your cohort class at this time.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
