'use client';

import React from 'react';
import { ProtectedRoute, RoleRoute } from '@/components/layout/route-guards';
import { DashboardHeader, StatCard, SectionHeader } from '@/components/dashboard/dashboard-card';
import { LineChart } from '@/components/charts/charts';
import { useAuthStore } from '@/store/authStore';
import { useDashboardStore } from '@/store/dashboardStore';
import { BookOpen, Users, CheckSquare, Clipboard, Clock, Check } from 'lucide-react';

const ATTENDANCE_DATA = [
  { week: 'Wk 1', attendance: 92.4 },
  { week: 'Wk 2', attendance: 93.6 },
  { week: 'Wk 3', attendance: 95.1 },
  { week: 'Wk 4', attendance: 94.2 },
  { week: 'Wk 5', attendance: 93.8 },
  { week: 'Wk 6', attendance: 94.6 },
];

export default function TeacherDashboard() {
  const { user } = useAuthStore();
  const { todayClasses, markTeacherAttendance } = useDashboardStore();

  const stats = [
    { 
      title: 'Assigned Batches', 
      value: '6 Classes', 
      icon: <BookOpen size={20} />, 
      description: 'Averages 4 lecture hrs/day' 
    },
    { 
      title: 'Students Registered', 
      value: '148', 
      icon: <Users size={20} />, 
      description: 'Across all science modules' 
    },
    { 
      title: 'Weekly Attendance', 
      value: '94.6%', 
      icon: <CheckSquare size={20} />, 
      description: 'Excellent cohort progress', 
      trend: { value: 1.5, isPositive: true } 
    },
    { 
      title: 'Grading Queue', 
      value: '12 Papers', 
      icon: <Clipboard size={20} />, 
      description: 'Term project submissions' 
    },
  ];

  const handleMarkAttendance = (classId: string, subject: string) => {
    markTeacherAttendance(classId);
    alert(`Attendance logged successfully for class "${subject}"! Check top-right system audit trails.`);
  };

  return (
    <ProtectedRoute>
      <RoleRoute allowedRoles={['TEACHER']}>
        <div className="space-y-8 animate-fade-in">
          <DashboardHeader
            title="Teacher Portal"
            description={`Logged in as Teaching Specialist: ${user?.name}`}
          />

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <StatCard 
                key={stat.title}
                title={stat.title}
                value={stat.value}
                icon={stat.icon}
                description={stat.description}
                trend={stat.trend}
              />
            ))}
          </div>

          {/* Classes lists & Attendance graph */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Today's Schedule */}
            <div className="lg:col-span-5 bg-white p-6 border border-slate-200/85 rounded-3xl shadow-sm flex flex-col justify-between">
              <div>
                <SectionHeader title="Today's Timetable" subtitle="Select a class to log attendance details" />
                <div className="space-y-4">
                  {todayClasses.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 flex items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <h4 className="text-sm font-extrabold text-slate-900">{item.subject}</h4>
                        <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400">
                          <span className="flex items-center gap-1">
                            <Clock size={10} /> {item.time.split(' - ')[0]}
                          </span>
                          <span>{item.classRoom}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleMarkAttendance(item.id, item.subject)}
                        className="px-3 py-1.5 bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 rounded-xl text-[10px] font-extrabold flex items-center gap-1 shadow-sm transition-colors cursor-pointer focus:outline-none"
                      >
                        <Check size={10} /> Log Roll
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <button className="w-full py-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100/80 text-slate-700 rounded-xl text-xs font-bold text-center mt-6 transition-all cursor-pointer focus:outline-none">
                View Full Teaching Rota
              </button>
            </div>

            {/* Attendance line chart */}
            <div className="lg:col-span-7 bg-white p-6 border border-slate-200/85 rounded-3xl shadow-sm">
              <SectionHeader title="Weekly Attendance Rate" subtitle="Percentage of student turnout across Science batches" />
              <LineChart data={ATTENDANCE_DATA} xKey="week" dataKeys={['attendance']} colors={['#2563EB']} />
            </div>
          </div>
        </div>
      </RoleRoute>
    </ProtectedRoute>
  );
}


