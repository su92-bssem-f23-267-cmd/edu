'use client';
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/authStore';
import { useClassStore } from '@/store/classStore';
import { useStudentStore } from '@/store/studentStore';
import { useAttendanceStore } from '@/store/attendanceStore';
import { ClipboardList, History, Calendar, CheckSquare, Users, Sparkles, UserCheck } from 'lucide-react';
import { BarChart } from '@/components/charts/charts';

export default function TeacherAttendanceDashboard() {
  const { user } = useAuthStore();
  const { classes } = useClassStore();
  const { students } = useStudentStore();
  const { attendance } = useAttendanceStore();

  // Retrieve classes taught by this teacher (Turing: usr_3)
  const teacherId = user?.id || 'usr_3';
  const myClasses = classes.filter((c) => c.classTeacherId === teacherId && c.status === 'Active');

  // Calculate stats for these classes
  const myClassIds = myClasses.map((c) => c.id);
  const myStudents = students.filter((s) => myClassIds.includes(s.classId));
  const myStudentIds = myStudents.map((s) => s.id);

  const myAttendanceRecords = attendance.filter((rec) => myStudentIds.includes(rec.studentId));
  
  const total = myAttendanceRecords.length;
  const present = myAttendanceRecords.filter((r) => r.status === 'Present').length;
  const late = myAttendanceRecords.filter((r) => r.status === 'Late').length;

  const averagePresence = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

  // Chart data: average attendance rate per class
  const classChartData = myClasses.map((cls) => {
    const classRecords = myAttendanceRecords.filter((r) => r.classId === cls.id);
    const cTotal = classRecords.length;
    const cPresent = classRecords.filter((r) => r.status === 'Present' || r.status === 'Late').length;
    const rate = cTotal > 0 ? Math.round((cPresent / cTotal) * 100) : 0;
    return {
      name: `${cls.name}-${cls.section}`,
      'Attendance Rate (%)': rate,
    };
  });

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-100 pb-5 dark:border-slate-800">
        <span className="text-3xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Teacher Panel</span>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl mt-0.5">
          Student Attendance Overview
        </h1>
        <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">
          Manage daily attendance, record checklists, and verify trends for your active student streams.
        </p>
      </div>

      {/* Grid Quick Navigation Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Take Attendance card */}
        <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 hover:shadow-md transition-all">
          <CardContent className="p-5 flex items-start gap-4">
            <div className="rounded-lg bg-blue-50 p-2.5 dark:bg-blue-950/30">
              <ClipboardList className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="space-y-1.5 flex-1">
              <h3 className="font-bold text-slate-900 dark:text-white">Record Checklists</h3>
              <p className="text-xs text-slate-500 dark:text-slate-450">
                Mark present/absent/late roster statuses for classes assigned to your schedule today.
              </p>
              <div className="pt-2">
                <Link href="/dashboard/teacher/attendance/take" passHref>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-8 px-4">
                    Mark Attendance
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* View Logs History card */}
        <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 hover:shadow-md transition-all">
          <CardContent className="p-5 flex items-start gap-4">
            <div className="rounded-lg bg-indigo-50 p-2.5 dark:bg-indigo-950/30">
              <History className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div className="space-y-1.5 flex-1">
              <h3 className="font-bold text-slate-900 dark:text-white">Logs History Checklist</h3>
              <p className="text-xs text-slate-500 dark:text-slate-450">
                Browse historically recorded checklists, modify notes, and view statistics for past dates.
              </p>
              <div className="pt-2">
                <Link href="/dashboard/teacher/attendance/history" passHref>
                  <Button size="sm" variant="outline" className="border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-350 dark:hover:bg-slate-900 text-xs h-8 px-4">
                    Browse History
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Taught Classes Summary Metrics */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Left Taught Stats Panel */}
        <div className="md:col-span-1 space-y-4">
          <Card className="border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-950">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-slate-400">Class Performance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <span className="text-xs text-slate-500 block">Average Presence Rate</span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white">{averagePresence}%</h3>
                  <span className="text-2xs font-semibold text-emerald-600 dark:text-emerald-400">Healthy presence</span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Your Configured Cohorts:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{myClasses.length} active</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Total Enrolled Students:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{myStudents.length} students</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Chart Performance */}
        <Card className="md:col-span-2 border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-950">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold text-slate-850 dark:text-slate-100">Presence Metrics per Cohort</CardTitle>
            <CardDescription className="text-3xs text-slate-400">Average student presence recorded under your classes</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            {classChartData.length > 0 ? (
              <BarChart
                data={classChartData as any}
                xKey="name"
                dataKeys={['Attendance Rate (%)']}
                colors={['#2563EB']}
                height={180}
              />
            ) : (
              <div className="flex h-[180px] items-center justify-center text-xs text-slate-400">
                No active classes recorded under your teacher profile
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
