'use client';
/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps, @typescript-eslint/no-unused-vars */

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useClassStore } from '@/store/classStore';
import { useStudentStore } from '@/store/studentStore';
import { useAttendanceStore } from '@/store/attendanceStore';
import { useAuthStore } from '@/store/authStore';
import { AttendanceTable } from '@/components/attendance/attendance-table';
import { AttendanceStatus } from '@/types/attendance';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Save, Calendar, Search } from 'lucide-react';
import { toast } from 'sonner';

export default function TeacherAttendanceHistoryPage() {
  const { user } = useAuthStore();
  const { classes } = useClassStore();
  const { students } = useStudentStore();
  const { getAttendanceByDateAndClass, submitAttendance } = useAttendanceStore();

  const teacherId = user?.id || 'usr_3';

  // Classes assigned to teacher
  const myClasses = classes.filter(
    (c) => c.classTeacherId === teacherId && c.status === 'Active'
  );

  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('2026-06-08'); // default past date in June
  
  const [records, setRecords] = useState<Record<string, { status: AttendanceStatus; remarks: string }>>({});

  useEffect(() => {
    if (myClasses.length > 0 && !selectedClassId) {
      setSelectedClassId(myClasses[0].id);
    }
  }, [myClasses, selectedClassId]);

  const classStudents = students.filter(
    (student) => student.classId === selectedClassId && student.status === 'Active'
  );

  // Load existing records for the class and date
  useEffect(() => {
    if (!selectedClassId) return;

    const existingLogs = getAttendanceByDateAndClass(selectedDate, selectedClassId);
    const initialRecords: Record<string, { status: AttendanceStatus; remarks: string }> = {};

    classStudents.forEach((student) => {
      const match = existingLogs.find((l) => l.studentId === student.id);
      initialRecords[student.id] = {
        status: match ? match.status : 'Present', // Default to present if not logged
        remarks: match ? match.remarks || '' : '',
      };
    });

    setRecords(initialRecords);
  }, [selectedClassId, selectedDate, students]);

  const handleRecordChange = (studentId: string, status: AttendanceStatus, remarks: string) => {
    setRecords((prev) => ({
      ...prev,
      [studentId]: { status, remarks },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassId) return;

    const payload = classStudents.map((student) => {
      const rec = records[student.id] || { status: 'Present', remarks: '' };
      return {
        studentId: student.id,
        classId: selectedClassId,
        date: selectedDate,
        status: rec.status,
        remarks: rec.remarks,
      };
    });

    submitAttendance(payload);
    toast.success(`Historical attendance records overwritten successfully.`);
  };

  const selectedClassInfo = classes.find((c) => c.id === selectedClassId);
  const totalStudents = classStudents.length;

  // Calculate quick summary metrics
  const recordsList = Object.values(records);
  const presentCount = recordsList.filter((r) => r.status === 'Present').length;
  const lateCount = recordsList.filter((r) => r.status === 'Late').length;
  const absentCount = recordsList.filter((r) => r.status === 'Absent').length;
  const excusedCount = recordsList.filter((r) => r.status === 'Excused').length;

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/teacher/attendance" passHref>
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full border border-slate-100 bg-white/50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/50">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <span className="text-3xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Teacher Panel</span>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none mt-0.5">
            Attendance Logs History
          </h1>
        </div>
      </div>

      {myClasses.length > 0 ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Query Filter bar */}
          <Card className="border-slate-100 bg-white/70 shadow-xs backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
            <CardContent className="p-5 flex flex-wrap gap-4 items-end justify-between">
              <div className="flex flex-wrap gap-4 items-center flex-1">
                <div className="flex flex-col gap-1.5 min-w-[200px] flex-1 sm:flex-initial">
                  <Label htmlFor="classId" className="text-2xs font-bold uppercase tracking-wider text-slate-400">
                    Cohort Class
                  </Label>
                  <select
                    id="classId"
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-850 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                  >
                    {myClasses.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} ({cls.section})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5 min-w-[150px] flex-1 sm:flex-initial">
                  <Label htmlFor="date" className="text-2xs font-bold uppercase tracking-wider text-slate-400">
                    Query Log Date
                  </Label>
                  <Input
                    id="date"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="text-xs"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick breakdown status count metrics */}
          <div className="grid grid-cols-4 gap-2 text-center md:gap-4">
            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/20 p-2 text-emerald-700 dark:text-emerald-400">
              <span className="text-3xs font-semibold uppercase tracking-wider">Present</span>
              <p className="text-base font-bold mt-0.5">{presentCount}</p>
            </div>
            <div className="rounded-lg bg-amber-50 dark:bg-amber-950/20 p-2 text-amber-700 dark:text-amber-400">
              <span className="text-3xs font-semibold uppercase tracking-wider">Late</span>
              <p className="text-base font-bold mt-0.5">{lateCount}</p>
            </div>
            <div className="rounded-lg bg-rose-50 dark:bg-rose-950/20 p-2 text-rose-700 dark:text-rose-400">
              <span className="text-3xs font-semibold uppercase tracking-wider">Absent</span>
              <p className="text-base font-bold mt-0.5">{absentCount}</p>
            </div>
            <div className="rounded-lg bg-sky-50 dark:bg-sky-950/20 p-2 text-sky-700 dark:text-sky-400">
              <span className="text-3xs font-semibold uppercase tracking-wider">Excused</span>
              <p className="text-base font-bold mt-0.5">{excusedCount}</p>
            </div>
          </div>

          {/* History List card */}
          <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
            <CardHeader className="pb-2">
              <CardTitle className="text-md font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Calendar className="h-4.5 w-4.5 text-blue-500" />
                Roster Checklist History
              </CardTitle>
              <CardDescription className="text-2xs text-slate-500">
                Inspect checklist logs. You can overwrite or correct statuses here.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              {totalStudents > 0 ? (
                <div className="space-y-4">
                  <AttendanceTable
                    studentsList={classStudents}
                    records={records}
                    onRecordChange={handleRecordChange}
                  />

                  <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                    <Button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs h-9 px-6 gap-1.5 shadow-md"
                    >
                      <Save className="h-4 w-4" />
                      Save Log Modifications
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-12 text-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-300 mb-2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  <h5 className="font-extrabold text-slate-700 dark:text-slate-350 text-sm">No Student Logs Available</h5>
                  <p className="text-xs text-slate-400 max-w-sm mt-1">
                    There are no students enrolled in this cohort class for the selected query date.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </form>
      ) : (
        <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 p-12 text-center">
          <CardContent className="flex flex-col items-center justify-center">
            <h5 className="font-extrabold text-slate-700 dark:text-slate-300 text-sm">Access Restricted</h5>
            <p className="text-xs text-slate-400 max-w-md mt-1">
              You are not assigned as a Class Teacher to any active cohort.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
