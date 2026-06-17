'use client';
/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps, @typescript-eslint/no-unused-vars */

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useClassStore } from '@/store/classStore';
import { useStudentStore } from '@/store/studentStore';
import { useAttendanceStore } from '@/store/attendanceStore';
import { AttendanceTable } from '@/components/attendance/attendance-table';
import { AttendanceStatus } from '@/types/attendance';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ArrowLeft, CheckCircle2, Save, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

export default function TakeAttendancePage() {
  const { classes } = useClassStore();
  const { students } = useStudentStore();
  const { getAttendanceByDateAndClass, submitAttendance } = useAttendanceStore();

  const activeClasses = classes.filter((c) => c.status === 'Active');

  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  
  // Local state for the attendance records of the loaded class roster
  const [records, setRecords] = useState<Record<string, { status: AttendanceStatus; remarks: string }>>({});

  // Default to the first active class when loaded
  useEffect(() => {
    if (activeClasses.length > 0 && !selectedClassId) {
      setSelectedClassId(activeClasses[0].id);
    }
  }, [activeClasses, selectedClassId]);

  // Load students and existing attendance records whenever class or date changes
  const classStudents = students.filter(
    (student) => student.classId === selectedClassId && student.status === 'Active'
  );

  useEffect(() => {
    if (!selectedClassId) return;

    // Fetch existing logs if they exist
    const existingLogs = getAttendanceByDateAndClass(selectedDate, selectedClassId);
    const initialRecords: Record<string, { status: AttendanceStatus; remarks: string }> = {};

    classStudents.forEach((student) => {
      const match = existingLogs.find((l) => l.studentId === student.id);
      initialRecords[student.id] = {
        status: match ? match.status : 'Present', // Default to present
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

  const handleMarkAllPresent = () => {
    const updated = { ...records };
    classStudents.forEach((s) => {
      if (updated[s.id]) {
        updated[s.id] = { ...updated[s.id], status: 'Present' };
      }
    });
    setRecords(updated);
    toast.success('Marked all roster students as Present (draft)');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassId) {
      toast.error('Please select a class cohort');
      return;
    }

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
    toast.success(`Attendance submitted successfully for ${selectedDate}`);
  };

  const selectedClassInfo = classes.find((c) => c.id === selectedClassId);

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header breadcrumbs */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/admin/attendance" passHref>
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full border border-slate-100 bg-white/50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/50">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <span className="text-3xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Attendance</span>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none mt-0.5">
            Mark Class Attendance
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Filtering configuration card */}
        <Card className="border-slate-100 bg-white/70 shadow-xs backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
          <CardContent className="p-5 flex flex-wrap gap-4 items-end justify-between">
            <div className="flex flex-wrap gap-4 items-center flex-1">
              {/* Class Selection */}
              <div className="flex flex-col gap-1.5 min-w-[200px] flex-1 sm:flex-initial">
                <Label htmlFor="classId" className="text-2xs font-bold uppercase tracking-wider text-slate-400">
                  Class Cohort
                </Label>
                <select
                  id="classId"
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                >
                  {activeClasses.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name} ({cls.section}) - {cls.studentsCount} students
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Selection */}
              <div className="flex flex-col gap-1.5 min-w-[150px] flex-1 sm:flex-initial">
                <Label htmlFor="date" className="text-2xs font-bold uppercase tracking-wider text-slate-400">
                  Target Date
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

            {/* Bulk Actions */}
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleMarkAllPresent}
                disabled={classStudents.length === 0}
                className="border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900 text-xs h-9 px-3 gap-1.5"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Mark All Present
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Student Roster Card */}
        <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
          <CardHeader className="pb-2">
            <CardTitle className="text-md font-bold text-slate-800 dark:text-slate-100">
              Roster Checklist
            </CardTitle>
            <CardDescription className="text-2xs text-slate-500">
              Mark individual student status for {selectedClassInfo ? `${selectedClassInfo.name}-${selectedClassInfo.section}` : 'selected cohort'}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            {classStudents.length > 0 ? (
              <div className="space-y-4">
                <AttendanceTable
                  studentsList={classStudents}
                  records={records}
                  onRecordChange={handleRecordChange}
                />
                
                {/* Save button footer */}
                <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                  <Button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs h-9 px-6 gap-1.5 shadow-md"
                  >
                    <Save className="h-4 w-4" />
                    Save Attendance Log
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-12 text-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-300 mb-2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                <h5 className="font-extrabold text-slate-700 dark:text-slate-350 text-sm">No Active Students</h5>
                <p className="text-xs text-slate-400 max-w-sm mt-1">
                  There are no active students enrolled in this cohort. Go to Student Management to register students.
                  {/* Wait, the directory name is Student Management, but we have placeholder page */}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
