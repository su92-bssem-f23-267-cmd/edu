'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */

import React from 'react';
import { useAttendanceStore } from '@/store/attendanceStore';
import { useClassStore } from '@/store/classStore';
import { BarChart, LineChart, PieChart } from '@/components/charts/charts';

export const AttendanceChart: React.FC = () => {
  const { attendance } = useAttendanceStore();
  const { classes } = useClassStore();

  // 1. Pie Chart: Status Breakdown
  const statusCounts = attendance.reduce(
    (acc, record) => {
      acc[record.status] = (acc[record.status] || 0) + 1;
      return acc;
    },
    { Present: 0, Absent: 0, Late: 0, Excused: 0 } as Record<string, number>
  );

  const pieData = [
    { name: 'Present', value: statusCounts.Present },
    { name: 'Absent', value: statusCounts.Absent },
    { name: 'Late', value: statusCounts.Late },
    { name: 'Excused', value: statusCounts.Excused },
  ].filter((d) => d.value > 0);

  const pieColors = ['#10B981', '#EF4444', '#F59E0B', '#38BDF8'];

  // 2. Line Chart: Daily Attendance Rate Trend (June 2026)
  const recordsByDate = attendance.reduce((acc, record) => {
    if (!acc[record.date]) {
      acc[record.date] = { total: 0, presentOrLate: 0 };
    }
    acc[record.date].total += 1;
    if (record.status === 'Present' || record.status === 'Late') {
      acc[record.date].presentOrLate += 1;
    }
    return acc;
  }, {} as Record<string, { total: number; presentOrLate: number }>);

  // Sort dates
  const sortedDates = Object.keys(recordsByDate).sort();
  const lineData = sortedDates.map((date) => {
    const { total, presentOrLate } = recordsByDate[date];
    const rate = total > 0 ? Math.round((presentOrLate / total) * 100) : 0;
    const dateParts = date.split('-');
    const label = dateParts.length === 3 ? `${dateParts[1]}/${dateParts[2]}` : date;
    return {
      name: label,
      'Attendance Rate (%)': rate,
    };
  });

  // 3. Bar Chart: Class-wise Attendance Comparison
  const classData = classes.map((cls) => {
    const classRecords = attendance.filter((rec) => rec.classId === cls.id);
    const total = classRecords.length;
    const presentOrLate = classRecords.filter((rec) => rec.status === 'Present' || rec.status === 'Late').length;
    const rate = total > 0 ? Math.round((presentOrLate / total) * 100) : 0;
    return {
      name: `${cls.name}-${cls.section}`,
      'Presence Rate (%)': rate,
    };
  });

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {/* Status Breakdown (Pie) */}
      <div className="border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950 rounded-2xl">
        <div className="p-5 pb-2">
          <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">Status Breakdown</h4>
          <p className="text-2xs text-slate-500 dark:text-slate-400">
            Ratio of overall attendance categories
          </p>
        </div>
        <div className="flex flex-col items-center justify-center p-0 pb-4">
          {pieData.length > 0 ? (
            <div className="w-full flex justify-center">
              <PieChart data={pieData} colors={pieColors} height={240} />
            </div>
          ) : (
            <div className="flex h-[240px] items-center justify-center text-sm text-slate-400">
              No attendance data recorded yet
            </div>
          )}
        </div>
      </div>

      {/* Class Comparison (Bar) */}
      <div className="border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950 rounded-2xl">
        <div className="p-5 pb-2">
          <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">Performance by Cohort</h4>
          <p className="text-2xs text-slate-500 dark:text-slate-400">
            Average attendance rate per class
          </p>
        </div>
        <div className="p-5 pt-2">
          {classData.length > 0 ? (
            <BarChart
              data={classData as any}
              xKey="name"
              dataKeys={['Presence Rate (%)']}
              colors={['#2563EB']}
              height={220}
            />
          ) : (
            <div className="flex h-[220px] items-center justify-center text-sm text-slate-400">
              No class statistics available
            </div>
          )}
        </div>
      </div>

      {/* Attendance Trend (Line) */}
      <div className="col-span-1 border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950 rounded-2xl md:col-span-2 lg:col-span-1">
        <div className="p-5 pb-2">
          <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">Daily Attendance Rate</h4>
          <p className="text-2xs text-slate-500 dark:text-slate-400">
            Chronological trend for active days
          </p>
        </div>
        <div className="p-5 pt-2">
          {lineData.length > 0 ? (
            <LineChart
              data={lineData as any}
              xKey="name"
              dataKeys={['Attendance Rate (%)']}
              colors={['#38BDF8']}
              height={220}
            />
          ) : (
            <div className="flex h-[220px] items-center justify-center text-sm text-slate-400">
              No trend data available
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttendanceChart;
