'use client';

import React, { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useSubjectStore } from '@/store/subjectStore';
import { useClassStore } from '@/store/classStore';
import { useTeacherStore } from '@/store/teacherStore';
import { useStudentStore } from '@/store/studentStore';
import { DashboardHeader } from '@/components/dashboard/dashboard-card';
import { DetailSection, InfoItem } from '@/components/ui/profile-card';
import { 
  BookOpen, 
  FolderGit, 
  Users, 
  GraduationCap, 
  Award,
  Layers,
  ChevronRight,
  X 
} from 'lucide-react';

export default function TeacherSubjects() {
  const { user } = useAuthStore();
  const { subjects } = useSubjectStore();
  const { classes } = useClassStore();
  const { teachers } = useTeacherStore();
  const { students } = useStudentStore();

  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="text-center py-12">
        <h2 className="text-lg font-black text-slate-800">Authentication Required</h2>
        <p className="text-xs text-slate-400 mt-2">Please log in to access your dashboard.</p>
      </div>
    );
  }

  // Resolve Teacher ID
  const currentTeacher = teachers.find(t => t.email === user.email || t.id === user.id);
  const teacherId = currentTeacher?.id || user.id;

  // Filter subjects matching this teacher
  const assignedSubjects = subjects.filter(s => s.assignedTeacherIds.includes(teacherId));

  const activeSubject = subjects.find(s => s.id === selectedSubjectId);
  
  // Resolve active subject classes, co-teachers, and students
  const activeClasses = activeSubject 
    ? classes.filter(c => activeSubject.assignedClassIds.includes(c.id))
    : [];

  const activeCoTeachers = activeSubject
    ? teachers.filter(t => activeSubject.assignedTeacherIds.includes(t.id) && t.id !== teacherId)
    : [];

  const activeStudentsCount = activeSubject
    ? students.filter(s => activeSubject.assignedClassIds.includes(s.classId)).length
    : 0;

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="My Subjects & Curriculum"
        description="Inspect syllabus parameters, check registered course codes, and review assigned class cohort streams."
      />

      {/* Stats Summary Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 bg-white border border-slate-200 rounded-3xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-primary-blue flex items-center justify-center">
            <BookOpen size={22} />
          </div>
          <div>
            <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider block">Assigned Syllabus Courses</span>
            <span className="text-xl font-black text-slate-900">{assignedSubjects.length} Courses</span>
          </div>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-3xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <FolderGit size={22} />
          </div>
          <div>
            <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider block">Specialization Field</span>
            <span className="text-sm font-black text-slate-800 block mt-1">
              {currentTeacher ? `${currentTeacher.department} Department` : 'Curriculum Faculty'}
            </span>
          </div>
        </div>
      </div>

      {/* Grid of Subject Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assignedSubjects.map((sub) => {
          const mappedClasses = classes.filter(c => sub.assignedClassIds.includes(c.id));
          return (
            <div
              key={sub.id}
              onClick={() => setSelectedSubjectId(sub.id)}
              className="p-6 bg-white border border-slate-200 hover:border-primary-blue hover:shadow-lg hover:shadow-blue-500/5 rounded-3xl transition-all cursor-pointer group flex flex-col justify-between h-48 relative overflow-hidden"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <span className="px-2.5 py-1 text-[10px] font-mono font-bold text-blue-700 bg-blue-50 border border-blue-100 rounded-lg">
                    {sub.code}
                  </span>
                  <span className={`w-2 h-2 rounded-full ${sub.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                </div>
                <h4 className="text-xs font-black text-slate-900 group-hover:text-primary-blue transition-colors leading-snug">
                  {sub.name}
                </h4>
                <p className="text-[10px] text-slate-400 font-semibold line-clamp-2 mt-1">
                  {sub.description || 'No syllabus description provided.'}
                </p>
              </div>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-50 text-[9px] text-slate-500 font-bold">
                <span>
                  Mapped: {mappedClasses.map(c => `${c.name}-${c.section}`).join(', ') || 'None'}
                </span>
                <ChevronRight size={14} className="text-primary-blue transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Course Detail Drawer Overlay */}
      {selectedSubjectId && activeSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden animate-slide-in">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-slate-50/50">
              <div>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold text-blue-700 bg-blue-50 border border-blue-100 rounded-md">
                  {activeSubject.code}
                </span>
                <h3 className="text-base font-black text-slate-950 mt-2">
                  {activeSubject.name}
                </h3>
              </div>
              <button 
                onClick={() => setSelectedSubjectId(null)}
                className="p-1.5 border border-slate-200 hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors rounded-lg cursor-pointer focus:outline-none"
              >
                <X size={16} />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs font-semibold">
              {/* Description */}
              <div className="space-y-1.5">
                <span className="text-slate-400 text-[9px] uppercase tracking-wider block">Course Overview</span>
                <p className="text-slate-800 leading-relaxed bg-slate-50 p-4 border border-slate-100 rounded-2xl">
                  {activeSubject.description || 'No detailed course syllabus descriptions has been registered.'}
                </p>
              </div>

              {/* Grid information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 text-[9px] uppercase tracking-wider block mb-1">Enrolled Cohorts</span>
                  <div className="space-y-1.5">
                    {activeClasses.map(c => (
                      <span key={c.id} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 rounded-xl text-slate-800 text-[10px]">
                        <Layers size={10} className="text-slate-400" />
                        {c.name} - Section {c.section}
                      </span>
                    ))}
                    {activeClasses.length === 0 && <span className="text-slate-450 italic">None</span>}
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 text-[9px] uppercase tracking-wider block mb-1">Total Attending Students</span>
                  <span className="text-sm font-black text-slate-850 flex items-center gap-1.5 mt-1">
                    <Users size={16} className="text-primary-blue" />
                    {activeStudentsCount} Active Students
                  </span>
                </div>
              </div>

              {/* Co-Lecturers Faculty */}
              <div className="pt-4 border-t border-slate-100">
                <span className="text-slate-400 text-[9px] uppercase tracking-wider block mb-2">Subject Co-Teachers & Faculty</span>
                <div className="space-y-2">
                  {activeCoTeachers.map(t => (
                    <div key={t.id} className="flex items-center gap-3 p-2 bg-slate-50/50 border border-slate-100 rounded-xl">
                      {t.profilePicture ? (
                        <img src={t.profilePicture} alt={t.name} className="w-8 h-8 rounded-lg object-cover shrink-0" />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-primary-blue flex items-center justify-center font-black text-[10px] shrink-0">
                          {t.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                        </div>
                      )}
                      <div>
                        <span className="block text-slate-800 font-extrabold">{t.name}</span>
                        <span className="block text-[9px] text-slate-400">{t.department} Division • {t.email}</span>
                      </div>
                    </div>
                  ))}
                  {activeCoTeachers.length === 0 && (
                    <p className="text-[10px] text-slate-400 italic">No other co-teachers assigned to this subject syllabus.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedSubjectId(null)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

