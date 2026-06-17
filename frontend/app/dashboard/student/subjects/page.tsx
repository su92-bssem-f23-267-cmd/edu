'use client';

import React, { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useStudentStore } from '@/store/studentStore';
import { useClassStore } from '@/store/classStore';
import { useSubjectStore } from '@/store/subjectStore';
import { useTeacherStore } from '@/store/teacherStore';
import { DashboardHeader } from '@/components/dashboard/dashboard-card';
import { DetailSection } from '@/components/ui/profile-card';
import { 
  BookOpen, 
  User, 
  Calendar, 
  CheckCircle2, 
  GraduationCap,
  Clock,
  ChevronRight,
  X 
} from 'lucide-react';

export default function StudentSubjects() {
  const { user } = useAuthStore();
  const { students } = useStudentStore();
  const { classes } = useClassStore();
  const { subjects } = useSubjectStore();
  const { teachers } = useTeacherStore();

  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="text-center py-12">
        <h2 className="text-lg font-black text-slate-800">Authentication Required</h2>
        <p className="text-xs text-slate-400 mt-2">Please log in to view your academic subjects.</p>
      </div>
    );
  }

  // Find active student record
  const currentStudent = students.find(s => s.email === user.email || s.id === user.id);
  
  if (!currentStudent) {
    return (
      <div className="text-center py-12">
        <h2 className="text-lg font-black text-slate-800">Student Profile Not Found</h2>
        <p className="text-xs text-slate-400 mt-2">No student records were found matching your account email.</p>
      </div>
    );
  }

  const studentClass = classes.find(c => c.id === currentStudent.classId);

  // Retrieve subjects mapped to the student's class
  const studentSubjects = subjects.filter(s => s.assignedClassIds.includes(currentStudent.classId));

  const activeSubject = subjects.find(s => s.id === selectedSubjectId);

  // Resolve assigned teachers for the active subject
  const activeSubjectTeachers = activeSubject
    ? teachers.filter(t => activeSubject.assignedTeacherIds.includes(t.id))
    : [];

  // Generate mock test dates based on subject ID to keep them deterministic
  const getMockTests = (subId: string) => {
    switch (subId) {
      case 'sub_1': // Algebra
        return [
          { name: 'Linear Equations Quiz', date: '2026-06-18', time: '10:00 AM', weight: '10%' },
          { name: 'Algebra Midterm Exam', date: '2026-06-25', time: '09:00 AM', weight: '30%' }
        ];
      case 'sub_2': // Thermodynamics
        return [
          { name: 'Laws of Thermo Assignment', date: '2026-06-19', time: '11:59 PM', weight: '15%' },
          { name: 'Heat Transfer Lab Viva', date: '2026-06-26', time: '01:30 PM', weight: '20%' }
        ];
      case 'sub_3': // General Science
        return [
          { name: 'Chemical Bonding Quiz', date: '2026-06-16', time: '08:30 AM', weight: '10%' },
          { name: 'Science Semester Paper', date: '2026-07-02', time: '10:00 AM', weight: '40%' }
        ];
      default:
        return [
          { name: 'Class Assessment Test 1', date: '2026-06-20', time: '09:00 AM', weight: '15%' },
          { name: 'Subject Final Exam Project', date: '2026-06-30', time: '11:59 PM', weight: '35%' }
        ];
    }
  };

  // Compile all upcoming tests for all student's subjects for the timeline
  const allUpcomingTests = studentSubjects.flatMap(sub => 
    getMockTests(sub.id).map(test => ({
      ...test,
      subjectName: sub.name,
      subjectCode: sub.code
    }))
  ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="My Registered Subjects"
        description={`Enrolled class: ${studentClass ? `${studentClass.name} - Section ${studentClass.section}` : 'Unassigned'}`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Subjects Cards */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {studentSubjects.map((sub) => {
              const subTeachers = teachers.filter(t => sub.assignedTeacherIds.includes(t.id));
              const tests = getMockTests(sub.id);

              return (
                <div
                  key={sub.id}
                  onClick={() => setSelectedSubjectId(sub.id)}
                  className="p-5 bg-white border border-slate-200 hover:border-primary-blue hover:shadow-lg hover:shadow-blue-500/5 rounded-3xl transition-all cursor-pointer group flex flex-col justify-between h-48 relative overflow-hidden"
                >
                  {/* Decorative tag */}
                  <div className="absolute left-0 top-0 right-0 h-1 bg-primary-blue" />
                  
                  <div className="space-y-1 mt-1">
                    <span className="text-[9px] font-black uppercase text-primary-blue bg-blue-50/50 border border-blue-100/50 px-2 py-0.5 rounded">
                      {sub.code}
                    </span>
                    <h4 className="text-xs font-black text-slate-900 group-hover:text-primary-blue transition-colors pt-1">
                      {sub.name}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-semibold line-clamp-2 mt-1">
                      {sub.description || 'No course overview provided.'}
                    </p>
                  </div>

                  <div className="pt-3 mt-4 border-t border-slate-50 flex items-center justify-between text-[9px] text-slate-500 font-bold">
                    <span>
                      Faculty: {subTeachers.map(t => t.name).join(', ') || 'No teacher assigned'}
                    </span>
                    <span className="text-blue-700 flex items-center gap-0.5 font-black shrink-0">
                      {tests.length} tests upcoming
                      <ChevronRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </div>
              );
            })}

            {studentSubjects.length === 0 && (
              <p className="col-span-2 text-center text-xs font-bold py-12 text-slate-400 italic bg-white border border-dashed border-slate-200 rounded-3xl">
                No subjects registered for your class cohort.
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Timeline / Test dates */}
        <div className="space-y-6">
          <DetailSection title="Assessment Calendar">
            {allUpcomingTests.length > 0 ? (
              <div className="relative border-l border-slate-200 ml-2.5 pl-4 space-y-5 py-2">
                {allUpcomingTests.map((test, idx) => {
                  const daysLeft = Math.ceil((new Date(test.date).getTime() - new Date('2026-06-13').getTime()) / (1000 * 3600 * 24));
                  return (
                    <div key={idx} className="relative group text-xs">
                      {/* Timeline dot */}
                      <div className="absolute -left-[21.5px] top-1 w-3 h-3 rounded-full bg-primary-blue border-2 border-white ring-2 ring-blue-50 group-hover:scale-110 transition-transform" />
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-1.5 py-0.2 rounded text-[8px] font-mono bg-blue-50 text-blue-700 font-bold">
                            {test.subjectCode}
                          </span>
                          <span className="text-[10px] text-slate-450 font-bold">{test.subjectName}</span>
                        </div>
                        <h5 className="font-extrabold text-slate-900 leading-tight">
                          {test.name}
                        </h5>
                        
                        <div className="flex items-center gap-3.5 text-[9px] text-slate-450 font-semibold pt-0.5">
                          <span className="flex items-center gap-0.5">
                            <Calendar size={10} />
                            {test.date}
                          </span>
                          <span className="flex items-center gap-0.5">
                            <Clock size={10} />
                            {test.time}
                          </span>
                          <span className="text-indigo-650 font-bold">Weight: {test.weight}</span>
                        </div>

                        {daysLeft > 0 ? (
                          <span className="inline-block mt-1 text-[8px] font-black bg-emerald-50 text-emerald-700 px-1.5 py-0.2 rounded">
                            {daysLeft} days remaining
                          </span>
                        ) : daysLeft === 0 ? (
                          <span className="inline-block mt-1 text-[8px] font-black bg-amber-50 text-amber-700 px-1.5 py-0.2 rounded animate-pulse">
                            Today
                          </span>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-[10px] text-slate-400 italic text-center py-6">No assessment schedules uploaded.</p>
            )}
          </DetailSection>
        </div>
      </div>

      {/* Details Modal */}
      {selectedSubjectId && activeSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full max-h-[80vh] flex flex-col overflow-hidden animate-slide-in">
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

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs font-semibold">
              <div className="space-y-1.5">
                <span className="text-slate-400 text-[9px] uppercase tracking-wider block">Subject Overview</span>
                <p className="text-slate-800 leading-relaxed bg-slate-50 p-4 border border-slate-100 rounded-2xl">
                  {activeSubject.description || 'No syllabus scope provided.'}
                </p>
              </div>

              {/* Faculty Teachers */}
              <div className="space-y-2">
                <span className="text-slate-400 text-[9px] uppercase tracking-wider block">Course Faculty</span>
                <div className="grid grid-cols-1 gap-2">
                  {activeSubjectTeachers.map(t => (
                    <div key={t.id} className="flex items-center gap-3 p-2 border border-slate-100 bg-slate-50/20 rounded-xl">
                      {t.profilePicture ? (
                        <img src={t.profilePicture} alt={t.name} className="w-8 h-8 rounded-lg object-cover shrink-0" />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-primary-blue flex items-center justify-center font-black text-[9px] shrink-0">
                          {t.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                        </div>
                      )}
                      <div>
                        <span className="block font-black text-slate-800">{t.name}</span>
                        <span className="block text-[9px] text-slate-400">{t.department} Division • {t.email}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Specific Assessments */}
              <div className="space-y-2">
                <span className="text-slate-400 text-[9px] uppercase tracking-wider block">Upcoming Exams & Tasks</span>
                <div className="space-y-2">
                  {getMockTests(activeSubject.id).map((test, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-slate-55 border border-slate-100 rounded-xl">
                      <div>
                        <span className="block font-extrabold text-slate-900">{test.name}</span>
                        <span className="block text-[9px] text-slate-400 mt-0.5">{test.date} at {test.time}</span>
                      </div>
                      <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-750 text-[9px] font-black rounded-lg">
                        Weight: {test.weight}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedSubjectId(null)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md"
              >
                Close details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

