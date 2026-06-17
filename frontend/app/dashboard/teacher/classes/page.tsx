'use client';

import React, { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useClassStore } from '@/store/classStore';
import { useTeacherStore } from '@/store/teacherStore';
import { useStudentStore } from '@/store/studentStore';
import { useSubjectStore } from '@/store/subjectStore';
import { DashboardHeader } from '@/components/dashboard/dashboard-card';
import { DetailSection } from '@/components/ui/profile-card';
import { DataTable, StatusBadge, Column } from '@/components/ui/data-table';
import { Student } from '@/types/academic';
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  Award,
  ChevronRight,
  X
} from 'lucide-react';

export default function TeacherClasses() {
  const { user } = useAuthStore();
  const { classes } = useClassStore();
  const { teachers } = useTeacherStore();
  const { students } = useStudentStore();
  const { subjects } = useSubjectStore();

  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);

  // If the user isn't a teacher or isn't logged in (should be guarded, but handle gracefully)
  if (!user) {
    return (
      <div className="text-center py-12">
        <h2 className="text-lg font-black text-slate-800">Authentication Required</h2>
        <p className="text-xs text-slate-450 mt-2">Please log in to access this page.</p>
      </div>
    );
  }

  // Find corresponding teacher record
  const currentTeacher = teachers.find(t => t.email === user.email || t.id === user.id);
  const teacherId = currentTeacher?.id || user.id;

  // Resolve classes associated with this teacher
  // 1. Classes where this teacher is the Head Teacher
  const headClasses = classes.filter(c => c.classTeacherId === teacherId);
  
  // 2. Classes where this teacher teaches a subject
  const teacherSubjects = subjects.filter(s => s.assignedTeacherIds.includes(teacherId));
  const subjectClassIds = teacherSubjects.reduce<string[]>((acc, s) => {
    s.assignedClassIds.forEach(id => {
      if (!acc.includes(id)) acc.push(id);
    });
    return acc;
  }, []);

  // Merge classes and remove duplicates
  const allTaughtClassIds = Array.from(new Set([
    ...headClasses.map(c => c.id),
    ...subjectClassIds
  ]));

  const taughtClasses = classes.filter(c => allTaughtClassIds.includes(c.id));

  // Roster calculations
  const totalStudentsTaught = students.filter(s => allTaughtClassIds.includes(s.classId)).length;
  
  // Selected class for details
  const activeClass = classes.find(c => c.id === selectedClassId);
  const activeClassStudents = students.filter(s => s.classId === selectedClassId);

  // Columns for student roster inside active class
  const studentColumns: Column<Student>[] = [
    {
      header: 'Roll Number',
      accessorKey: 'rollNumber',
    },
    {
      header: 'Student Name',
      accessorKey: 'name',
      render: (row: Student) => (
        <span className="text-slate-900 font-extrabold block">
          {row.name}
        </span>
      )
    },
    {
      header: 'Gender',
      accessorKey: 'gender',
    },
    {
      header: 'Contact Number',
      accessorKey: 'contactNumber',
    },
    {
      header: 'Status',
      accessorKey: 'status',
      render: (row: Student) => <StatusBadge status={row.status} />
    }
  ];

  const studentMobileRender = (row: Student) => (
    <div className="flex justify-between items-center text-xs">
      <div>
        <h5 className="font-extrabold text-slate-900">{row.name}</h5>
        <span className="text-[10px] text-slate-400 block mt-0.5">Roll: {row.rollNumber} • {row.contactNumber}</span>
      </div>
      <StatusBadge status={row.status} />
    </div>
  );

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="My Classes & Roster"
        description="Inspect cohort sizes, monitor enrollment thresholds, and review student rosters assigned to your subjects."
      />

      {/* KPI Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-white border border-slate-200 rounded-3xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-primary-blue flex items-center justify-center">
            <Users size={22} />
          </div>
          <div>
            <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider block">Students Under Supervision</span>
            <span className="text-xl font-black text-slate-900">{totalStudentsTaught}</span>
          </div>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-3xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <GraduationCap size={22} />
          </div>
          <div>
            <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider block">Active Classes Taught</span>
            <span className="text-xl font-black text-slate-900">{taughtClasses.length} Cohorts</span>
          </div>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-3xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Award size={22} />
          </div>
          <div>
            <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider block">Head Teacher Allocation</span>
            <span className="text-xs font-black text-slate-800 block mt-1">
              {headClasses.length > 0 
                ? headClasses.map(c => `${c.name} (Sec ${c.section})`).join(', ') 
                : 'None Assigned'}
            </span>
          </div>
        </div>
      </div>

      {/* Classes list */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {taughtClasses.map((cls) => {
          const isHead = cls.classTeacherId === teacherId;
          const count = students.filter(s => s.classId === cls.id).length;
          const percent = Math.min(Math.round((count / cls.capacity) * 100), 100);

          return (
            <div 
              key={cls.id}
              onClick={() => setSelectedClassId(cls.id)}
              className="p-5 bg-white border border-slate-200 hover:border-primary-blue hover:shadow-lg hover:shadow-blue-500/5 rounded-3xl transition-all cursor-pointer group flex flex-col justify-between h-48 relative overflow-hidden"
            >
              {/* Glassmorphic Top Border Indicator */}
              <div className={`absolute left-0 top-0 right-0 h-1.5 ${isHead ? 'bg-primary-blue' : 'bg-slate-300'}`} />

              <div className="space-y-1 mt-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-slate-900 group-hover:text-primary-blue transition-colors">
                    {cls.name}
                  </h4>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                    isHead ? 'bg-blue-50 text-primary-blue border border-blue-150' : 'bg-slate-100 text-slate-500 border border-slate-200'
                  }`}>
                    {isHead ? 'Head Teacher' : 'Subject Faculty'}
                  </span>
                </div>
                <span className="text-[10px] font-bold text-slate-400">Section {cls.section}</span>
              </div>

              {/* Progress and Student Count */}
              <div className="space-y-2 mt-4">
                <div className="flex justify-between items-center text-[10px] font-extrabold text-slate-600">
                  <span>Enrolled Seats</span>
                  <span>{count} / {cls.capacity} filled</span>
                </div>
                <div className="w-full h-2 bg-slate-100 border border-slate-200/40 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${isHead ? 'bg-primary-blue' : 'bg-slate-400'}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-50 text-[10px] text-primary-blue font-black group-hover:translate-x-1 transition-transform">
                <span>View Enrolled Student Roster</span>
                <ChevronRight size={14} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Roster Overlay Drawer / Modal */}
      {selectedClassId && activeClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden animate-slide-in">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-slate-50/50">
              <div>
                <h3 className="text-base font-black text-slate-950">
                  Roster: {activeClass.name} - Section {activeClass.section}
                </h3>
                <p className="text-[11px] text-slate-500 font-semibold mt-1">
                  Enrolled Students Listing ({activeClassStudents.length} Students) • Seat Capacity Limit: {activeClass.capacity}
                </p>
              </div>
              <button 
                onClick={() => setSelectedClassId(null)}
                className="p-1.5 border border-slate-200 hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors rounded-lg cursor-pointer focus:outline-none"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1">
              <DataTable
                data={activeClassStudents}
                columns={studentColumns}
                mobileRender={studentMobileRender}
                emptyMessage="No students currently enrolled in this class stream."
              />
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedClassId(null)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md"
              >
                Close Roster
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

