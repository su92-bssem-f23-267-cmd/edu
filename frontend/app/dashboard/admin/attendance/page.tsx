'use client';

import React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AttendanceChart } from '@/components/attendance/attendance-chart';
import { useAttendanceStore } from '@/store/attendanceStore';
import { useLeaveStore } from '@/store/leaveStore';
import { useClassStore } from '@/store/classStore';
import { Users, FileText, UserCheck, Clock, UserX, ArrowRight, ClipboardList } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminAttendancePage() {
  const { attendance } = useAttendanceStore();
  const { leaves } = useLeaveStore();
  const { classes } = useClassStore();

  // Calculate metrics
  const totalRecords = attendance.length;
  const presentCount = attendance.filter((r) => r.status === 'Present').length;
  const lateCount = attendance.filter((r) => r.status === 'Late').length;
  const absentCount = attendance.filter((r) => r.status === 'Absent').length;
  
  const presenceRate = totalRecords > 0 
    ? Math.round(((presentCount + lateCount) / totalRecords) * 100) 
    : 0;

  const pendingLeaves = leaves.filter((l) => l.status === 'Pending').length;

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Title Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-5 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Attendance Center
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monitor institutional presence rates, approve leaves, and manage timetable scheduling.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/dashboard/admin/attendance/take" passHref>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-9 px-4 shadow-sm gap-1.5">
              <ClipboardList className="h-4 w-4" />
              Take Attendance
            </Button>
          </Link>
          <Link href="/dashboard/admin/attendance/reports" passHref>
            <Button variant="outline" className="border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-800 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900 text-xs h-9 px-4 gap-1.5">
              <FileText className="h-4 w-4" />
              Reports
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Summary Panel */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Presence Rate */}
        <Card className="border-slate-100 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-950">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Average Attendance</span>
              <h3 className="mt-1 text-2xl font-bold text-slate-800 dark:text-slate-100">{presenceRate}%</h3>
              <p className="mt-0.5 text-3xs text-emerald-600 font-medium">Optimal presence range</p>
            </div>
            <div className="rounded-lg bg-emerald-50 p-2.5 dark:bg-emerald-950/30">
              <UserCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
          </CardContent>
        </Card>

        {/* Absences */}
        <Card className="border-slate-100 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-950">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Total Absences Logged</span>
              <h3 className="mt-1 text-2xl font-bold text-slate-800 dark:text-slate-100">{absentCount}</h3>
              <p className="mt-0.5 text-3xs text-slate-500">Across June 2026 logs</p>
            </div>
            <div className="rounded-lg bg-rose-50 p-2.5 dark:bg-rose-950/30">
              <UserX className="h-5 w-5 text-rose-600 dark:text-rose-400" />
            </div>
          </CardContent>
        </Card>

        {/* Pending Leaves */}
        <Card className="border-slate-100 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-950">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Pending Leaves</span>
              <h3 className="mt-1 text-2xl font-bold text-slate-800 dark:text-slate-100">{pendingLeaves}</h3>
              <p className="mt-0.5 text-3xs text-slate-500">Awaiting review panel</p>
            </div>
            <div className="rounded-lg bg-amber-50 p-2.5 dark:bg-amber-950/30">
              <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
          </CardContent>
        </Card>

        {/* Active Classes */}
        <Card className="border-slate-100 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-950">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Active Cohorts</span>
              <h3 className="mt-1 text-2xl font-bold text-slate-800 dark:text-slate-100">
                {classes.filter((c) => c.status === 'Active').length}
              </h3>
              <p className="mt-0.5 text-3xs text-slate-500">Tuition streams configured</p>
            </div>
            <div className="rounded-lg bg-blue-50 p-2.5 dark:bg-blue-950/30">
              <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart Panels */}
      <AttendanceChart />

      {/* Quick Navigation Panels */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Leave Requests Panel */}
        <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-md font-bold text-slate-800 dark:text-slate-100">Leave Approvals Panel</CardTitle>
              <CardDescription className="text-2xs text-slate-500 dark:text-slate-400">
                Review and approve/deny pending teacher or student leave files.
              </CardDescription>
            </div>
            <Link href="/dashboard/admin/leave" passHref>
              <Button size="sm" variant="ghost" className="text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50/50 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-950/20 px-2 gap-1">
                Go <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-slate-100 bg-slate-50/40 p-4 text-center dark:border-slate-900 dark:bg-slate-900/10">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                You currently have <strong className="text-blue-600 dark:text-blue-400">{pendingLeaves} pending</strong> leave requests.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Timetable Configuration Panel */}
        <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-md font-bold text-slate-800 dark:text-slate-100">Timetable & Scheduling</CardTitle>
              <CardDescription className="text-2xs text-slate-500 dark:text-slate-400">
                Configure calendar time periods, classroom allocations, and instructors.
              </CardDescription>
            </div>
            <Link href="/dashboard/admin/timetable" passHref>
              <Button size="sm" variant="ghost" className="text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50/50 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-950/20 px-2 gap-1">
                Go <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-slate-100 bg-slate-50/40 p-4 text-center dark:border-slate-900 dark:bg-slate-900/10">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Edit weekly calendar slots for active classrooms and lab streams.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
