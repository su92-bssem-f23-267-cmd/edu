'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useClassStore } from '@/store/classStore';
import { useStudentStore } from '@/store/studentStore';
import { useAttendanceStore } from '@/store/attendanceStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { AttendanceStatusBadge } from '@/components/attendance/attendance-badge';
import { ArrowLeft, Download, FileSpreadsheet, Search, RefreshCw, Calendar, Award } from 'lucide-react';
import { toast } from 'sonner';

export default function AttendanceReportsPage() {
  const { classes } = useClassStore();
  const { students } = useStudentStore();
  const { attendance } = useAttendanceStore();

  const [classFilter, setClassFilter] = useState<string>('all');
  const [studentFilter, setStudentFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('2026-06-01');
  const [endDate, setEndDate] = useState<string>('2026-06-12');

  const activeClasses = classes.filter((c) => c.status === 'Active');

  // Filter students based on selected class
  const classStudents = students.filter(
    (s) => classFilter === 'all' || s.classId === classFilter
  );

  // Filter attendance logs
  const filteredLogs = attendance.filter((log) => {
    const logDate = new Date(log.date);
    const start = new Date(startDate);
    const end = new Date(endDate);

    const matchDate = logDate >= start && logDate <= end;
    const matchClass = classFilter === 'all' || log.classId === classFilter;
    const matchStudent = studentFilter === 'all' || log.studentId === studentFilter;

    return matchDate && matchClass && matchStudent;
  });

  // Calculate statistics
  const total = filteredLogs.length;
  const present = filteredLogs.filter((l) => l.status === 'Present').length;
  const absent = filteredLogs.filter((l) => l.status === 'Absent').length;
  const late = filteredLogs.filter((l) => l.status === 'Late').length;
  const excused = filteredLogs.filter((l) => l.status === 'Excused').length;

  const presenceRate = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

  const handleExportCSV = () => {
    toast.success('Mock export: Attendance report successfully converted and downloaded as CSV.');
  };

  const handleExportPDF = () => {
    toast.success('Mock export: Printable PDF report generated successfully.');
  };

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/admin/attendance" passHref>
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full border border-slate-100 bg-white/50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/50">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <span className="text-3xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Attendance</span>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none mt-0.5">
            Attendance Reports Query
          </h1>
        </div>
      </div>

      {/* Query Filters Card */}
      <Card className="border-slate-100 bg-white/70 shadow-xs backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
        <CardContent className="p-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 items-end">
          {/* Class select */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="class-select" className="text-2xs font-bold uppercase tracking-wider text-slate-400">
              Class Cohort
            </Label>
            <select
              id="class-select"
              value={classFilter}
              onChange={(e) => {
                setClassFilter(e.target.value);
                setStudentFilter('all'); // Reset student when class changes
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="all">All Classes</option>
              {activeClasses.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} ({cls.section})
                </option>
              ))}
            </select>
          </div>

          {/* Student select */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="student-select" className="text-2xs font-bold uppercase tracking-wider text-slate-400">
              Student Name
            </Label>
            <select
              id="student-select"
              value={studentFilter}
              onChange={(e) => setStudentFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="all">All Class Students</option>
              {classStudents.map((stud) => (
                <option key={stud.id} value={stud.id}>
                  {stud.name} ({stud.rollNumber})
                </option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="start-date" className="text-2xs font-bold uppercase tracking-wider text-slate-400">
              Start Date
            </Label>
            <Input
              id="start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="text-xs"
            />
          </div>

          {/* End Date */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="end-date" className="text-2xs font-bold uppercase tracking-wider text-slate-400">
              End Date
            </Label>
            <Input
              id="end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="text-xs"
            />
          </div>
        </CardContent>
      </Card>

      {/* Query Stats and Listing layout */}
      {total > 0 ? (
        <div className="space-y-6">
          {/* Performance rates row */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-950">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-2xs font-semibold text-slate-450 dark:text-slate-500 uppercase">Presence Rate</span>
                  <h4 className="text-xl font-bold text-slate-800 dark:text-white mt-0.5">{presenceRate}%</h4>
                </div>
                <Award className="h-5 w-5 text-blue-500" />
              </CardContent>
            </Card>

            <Card className="border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-950">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-2xs font-semibold text-slate-450 dark:text-slate-500 uppercase">Present Days</span>
                  <h4 className="text-xl font-bold text-slate-800 dark:text-white mt-0.5">{present}</h4>
                </div>
                <div className="h-2 w-2 rounded-full bg-emerald-500" />
              </CardContent>
            </Card>

            <Card className="border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-950">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-2xs font-semibold text-slate-450 dark:text-slate-500 uppercase">Late Days</span>
                  <h4 className="text-xl font-bold text-slate-800 dark:text-white mt-0.5">{late}</h4>
                </div>
                <div className="h-2 w-2 rounded-full bg-amber-500" />
              </CardContent>
            </Card>

            <Card className="border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-950">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-2xs font-semibold text-slate-450 dark:text-slate-500 uppercase">Unexcused Absences</span>
                  <h4 className="text-xl font-bold text-slate-800 dark:text-white mt-0.5">{absent}</h4>
                </div>
                <div className="h-2 w-2 rounded-full bg-rose-500" />
              </CardContent>
            </Card>
          </div>

          {/* Reports Logs Card */}
          <Card className="border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <CardHeader className="pb-3 flex flex-row items-center justify-between flex-wrap gap-3">
              <div>
                <CardTitle className="text-md font-bold text-slate-800 dark:text-slate-100">QueryResult Log</CardTitle>
                <CardDescription className="text-2xs text-slate-500">
                  Showing {total} logs from {startDate} to {endDate}
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleExportCSV}
                  className="border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-350 dark:hover:bg-slate-900 text-2xs h-8 px-2.5 gap-1"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" /> CSV Export
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleExportPDF}
                  className="border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-350 dark:hover:bg-slate-900 text-2xs h-8 px-2.5 gap-1"
                >
                  <Download className="h-3.5 w-3.5" /> PDF
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto border-t border-slate-100 dark:border-slate-800">
                <table className="w-full text-left text-xs font-semibold text-slate-600">
                  <thead className="bg-slate-50/70 text-2xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:bg-slate-900/40 dark:border-slate-800">
                    <tr>
                      <th className="px-6 py-3">Student Name</th>
                      <th className="px-6 py-3">Cohort Class</th>
                      <th className="px-6 py-3">Log Date</th>
                      <th className="px-6 py-3">Attendance</th>
                      <th className="px-6 py-3">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                    {filteredLogs.map((log) => {
                      const stud = students.find((s) => s.id === log.studentId);
                      const cls = classes.find((c) => c.id === log.classId);
                      return (
                        <tr key={log.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-900/10">
                          <td className="px-6 py-3.5 font-bold text-slate-900 dark:text-slate-100">
                            {stud?.name || 'Unknown student'}
                          </td>
                          <td className="px-6 py-3.5 text-xs">
                            {cls ? `${cls.name}-${cls.section}` : 'N/A'}
                          </td>
                          <td className="px-6 py-3.5 font-mono text-xs">
                            {log.date}
                          </td>
                          <td className="px-6 py-3.5">
                            <AttendanceStatusBadge status={log.status} />
                          </td>
                          <td className="px-6 py-3.5 text-slate-500 font-normal max-w-xs truncate">
                            {log.remarks || '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-16 text-center border border-dashed border-slate-200 rounded-2xl bg-white/50 dark:border-slate-800 dark:bg-slate-950/40">
          <Calendar className="h-10 w-10 text-slate-350 mb-3 animate-pulse" />
          <h5 className="font-extrabold text-slate-700 dark:text-slate-300 text-sm">No Attendance Logs Found</h5>
          <p className="text-xs text-slate-400 max-w-xs mt-1">
            Try expanding your date range filters, checking alternate classes, or marking class checklists for the current date.
          </p>
        </div>
      )}
    </div>
  );
}
