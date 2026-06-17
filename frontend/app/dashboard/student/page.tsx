'use client';

import React from 'react';
import { ProtectedRoute, RoleRoute } from '@/components/layout/route-guards';
import { DashboardHeader, StatCard, SectionHeader } from '@/components/dashboard/dashboard-card';
import { LineChart } from '@/components/charts/charts';
import { useAuthStore } from '@/store/authStore';
import { Book, Clock, Activity, Award, Download, FileText } from 'lucide-react';

const GRADES_DATA = [
  { exam: 'Quiz 1', physics: 78, algebra: 82 },
  { exam: 'Quiz 2', physics: 84, algebra: 80 },
  { exam: 'Midterm', physics: 82, algebra: 85 },
  { exam: 'Quiz 3', physics: 89, algebra: 88 },
  { exam: 'Term 1', physics: 91, algebra: 92 },
];

export default function StudentDashboard() {
  const { user } = useAuthStore();

  const stats = [
    { 
      title: 'Registered Subjects', 
      value: '5 Courses', 
      icon: <Book size={20} />, 
      description: 'Semester syllabus active' 
    },
    { 
      title: 'Pending Deadlines', 
      value: '2 Tasks', 
      icon: <Clock size={20} />, 
      description: 'Due in the next 48 hours' 
    },
    { 
      title: 'Lecture Attendance', 
      value: '98.2%', 
      icon: <Activity size={20} />, 
      description: 'Excellent cohort turnout', 
      trend: { value: 2.1, isPositive: true } 
    },
    { 
      title: 'Term Grade (GPA)', 
      value: '3.86', 
      icon: <Award size={20} />, 
      description: 'Top 10% grade percentile' 
    },
  ];

  const materials = [
    { name: 'Syllabus Outline 2026.pdf', size: '1.2 MB', course: 'Grade 12 Physics' },
    { name: 'Algebra Chapter 4 Practice.pdf', size: '840 KB', course: 'Grade 11 Algebra' },
    { name: 'Thermodynamics Formulas.pdf', size: '420 KB', course: 'Grade 12 Physics' },
  ];

  return (
    <ProtectedRoute>
      <RoleRoute allowedRoles={['STUDENT']}>
        <div className="space-y-8 animate-fade-in">
          <DashboardHeader
            title="Student Portal"
            description={`Welcome back to study modules, ${user?.name}`}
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

          {/* Grades History & Resources */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Grades graph */}
            <div className="lg:col-span-8 bg-white p-6 border border-slate-200/85 rounded-3xl shadow-sm">
              <SectionHeader title="Academic Scores Trend" subtitle="Quiz and exam results for Physics & Algebra (Percentage)" />
              <LineChart data={GRADES_DATA} xKey="exam" dataKeys={['physics', 'algebra']} colors={['#2563EB', '#06B6D4']} />
            </div>

            {/* Course materials downloads list */}
            <div className="lg:col-span-4 bg-white p-6 border border-slate-200/85 rounded-3xl shadow-sm flex flex-col justify-between">
              <div>
                <SectionHeader title="Syllabus Materials" subtitle="Shared by your teachers recently" />
                <div className="space-y-3.5">
                  {materials.map((file) => (
                    <div key={file.name} className="flex items-center justify-between gap-3 p-3 bg-slate-55 rounded-xl border border-slate-100">
                      <div className="flex items-center gap-2.5 truncate">
                        <FileText size={16} className="text-slate-450 shrink-0" />
                        <div className="truncate text-[11px] leading-tight">
                          <p className="font-extrabold text-slate-800 truncate" title={file.name}>{file.name}</p>
                          <span className="text-[10px] font-bold text-slate-400 mt-1 inline-block">{file.course} • {file.size}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => alert(`Mock download started for "${file.name}"!`)}
                        className="p-2 bg-white hover:bg-blue-50 text-slate-500 hover:text-primary-blue rounded-lg border border-slate-200 shadow-sm cursor-pointer shrink-0 transition-colors focus:outline-none"
                      >
                        <Download size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <button className="w-full py-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100/80 text-slate-700 rounded-xl text-xs font-bold text-center mt-6 transition-all cursor-pointer focus:outline-none">
                Enter Digital Library
              </button>
            </div>
          </div>
        </div>
      </RoleRoute>
    </ProtectedRoute>
  );
}


