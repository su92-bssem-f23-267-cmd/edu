'use client';
/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps, @typescript-eslint/no-unused-vars */

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { useParentStore } from '@/store/parentStore';
import { useStudentStore } from '@/store/studentStore';
import { useAttendanceStore } from '@/store/attendanceStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AttendanceStatusBadge } from '@/components/attendance/attendance-badge';
import { ArrowLeft, CheckCircle, Clock, XCircle, AlertTriangle, Users } from 'lucide-react';

export default function ParentAttendancePage() {
  const { selectedChild } = useParentStore();
  const { students } = useStudentStore();
  const { attendance } = useAttendanceStore();

  const selectedChildId = selectedChild?.id || '';

  // Get selected child logs
  const childLogs = attendance
    .filter((log) => log.studentId === selectedChildId)
    .sort((a, b) => b.date.localeCompare(a.date));

  const childObj = selectedChild || undefined;

  // Compute metrics
  const total = childLogs.length;
  const present = childLogs.filter((l) => l.status === 'Present').length;
  const late = childLogs.filter((l) => l.status === 'Late').length;
  const absent = childLogs.filter((l) => l.status === 'Absent').length;
  const excused = childLogs.filter((l) => l.status === 'Excused').length;

  const presenceRate = total > 0 ? Math.round(((present + late) / total) * 100) : 100;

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
            Children Presence Logs
          </h1>
        </div>
      </div>
      {selectedChildId ? (
        <div className="grid gap-6 md:grid-cols-3">
          {/* Left: Progress wheel */}
          <div className="md:col-span-1 space-y-4">
            <Card className="border-slate-100 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-950 text-center">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                  {childObj ? `${childObj.name}'s Attendance` : 'Attendance Rate'}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center p-6">
                <div className="relative flex items-center justify-center w-36 h-36">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="currentColor"
                      strokeWidth="8"
                      className="text-slate-100 dark:text-slate-900"
                      fill="transparent"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="currentColor"
                      strokeWidth="8"
                      className="text-blue-600 dark:text-blue-500"
                      fill="transparent"
                      strokeDasharray={251.2}
                      strokeDashoffset={251.2 - (251.2 * presenceRate) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-3xl font-black text-slate-800 dark:text-white">{presenceRate}%</span>
                    <span className="text-3xs text-slate-450 dark:text-slate-500 uppercase font-bold tracking-wider">Presence</span>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4 w-full border-t border-slate-100 pt-4 dark:border-slate-800 text-left">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-3xs font-semibold text-slate-400 block uppercase">Present</span>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{present} days</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Clock className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-3xs font-semibold text-slate-400 block uppercase">Late</span>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{late} days</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-3xs font-semibold text-slate-400 block uppercase">Absent</span>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{absent} days</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-sky-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-3xs font-semibold text-slate-400 block uppercase">Excused</span>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{excused} days</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Roster Logs List */}
          <div className="md:col-span-2 space-y-4">
            <Card className="border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
              <CardHeader className="pb-3">
                <CardTitle className="text-md font-bold text-slate-850 dark:text-slate-100">
                  {childObj ? `${childObj.name}'s Presence Logs` : 'Presence History'}
                </CardTitle>
                <CardDescription className="text-2xs text-slate-500">
                  Detailed day-by-day attendance checklists compiled for your child.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {total > 0 ? (
                  <div className="overflow-x-auto border-t border-slate-100 dark:border-slate-800">
                    <table className="w-full text-left text-xs font-semibold text-slate-650">
                      <thead className="bg-slate-50/70 border-b border-slate-100 dark:bg-slate-900/40 dark:border-slate-800 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                        <tr>
                          <th className="px-6 py-3">Date</th>
                          <th className="px-6 py-3">Attendance</th>
                          <th className="px-6 py-3">Remarks / Verification</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                        {childLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/20 dark:hover:bg-slate-900/10">
                            <td className="px-6 py-3.5 font-mono text-xs text-slate-800 dark:text-slate-200">
                              {log.date}
                            </td>
                            <td className="px-6 py-3.5">
                              <AttendanceStatusBadge status={log.status} />
                            </td>
                            <td className="px-6 py-3.5 text-slate-500 dark:text-slate-400 font-normal">
                              {log.remarks || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-8 text-center text-slate-400 text-xs">
                    No presence records found for this student.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <Card className="p-12 text-center text-slate-400 text-xs border border-slate-100 dark:border-slate-800">
          No children registered under this parent profile.
        </Card>
      )}
    </div>
  );
}
