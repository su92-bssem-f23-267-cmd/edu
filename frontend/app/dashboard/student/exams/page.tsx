'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useExamStore } from '@/store/examStore';
import { ExamScheduleTable } from '@/components/exam/exam-schedule-table';
import { ExamCalendar } from '@/components/exam/exam-calendar';
import { Calendar, List, Clock, X, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';

export default function StudentExamsPage() {
  const { exams, getScheduleByExamId } = useExamStore();

  // Filter exams for student's class (Grade 11 - class_1)
  const studentExams = exams.filter((e) => e.classId === 'class_1' && e.status !== 'Draft');

  const [activeScheduleExamId, setActiveScheduleExamId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  const handleScheduleClick = (examId: string) => {
    setActiveScheduleExamId(examId);
  };

  const activeExam = studentExams.find((e) => e.id === activeScheduleExamId);
  const activeSchedule = activeScheduleExamId ? getScheduleByExamId(activeScheduleExamId) : null;

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Title Header Section */}
      <div className="border-b border-slate-100 pb-5 dark:border-slate-800">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          My Exam Timetable
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Check dates, times, room venues, and details for upcoming examinations.
        </p>
      </div>

      {studentExams.length === 0 ? (
        <Card className="border-dashed border-slate-200 dark:border-slate-850 p-12 text-center flex flex-col items-center justify-center gap-3">
          <Calendar className="h-10 w-10 text-slate-350" />
          <div>
            <h4 className="font-bold text-slate-700 dark:text-slate-300">No scheduled exams</h4>
            <p className="text-xs text-slate-500 mt-1">There are no exam timetables published for your cohort at this time.</p>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {studentExams.map((exam) => {
            const formattedStart = new Date(exam.startDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            });
            const formattedEnd = new Date(exam.endDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <motion.div
                key={exam.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="overflow-hidden border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 rounded-2xl p-5 flex flex-col justify-between h-full gap-4">
                  <div className="space-y-2">
                    <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest block">
                      {exam.examType}
                    </span>
                    <h4 className="font-bold text-slate-800 dark:text-slate-100">{exam.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Duration: {formattedStart} to {formattedEnd}
                    </p>
                    <p className="text-2xs text-slate-400 font-semibold bg-slate-50 dark:bg-slate-900 py-1.5 px-2.5 rounded-lg border border-slate-100/30">
                      Subjects: {exam.subjects.join(', ')}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleScheduleClick(exam.id)}
                    className="text-xs h-8 gap-1.5 px-3 w-full cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" /> View Timetable Details
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Schedule Detail overlay Drawer */}
      <AnimatePresence>
        {activeScheduleExamId && activeExam && (
          <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 p-0 backdrop-blur-xs">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-full max-w-2xl bg-slate-50 h-full shadow-2xl flex flex-col justify-between dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800"
            >
              {/* Header */}
              <div className="p-5 bg-white border-b border-slate-100 flex items-center justify-between dark:bg-slate-950 dark:border-slate-800">
                <div>
                  <span className="text-[10px] font-black text-slate-450 uppercase tracking-widest block leading-none">
                    Exam Schedule
                  </span>
                  <h3 className="font-extrabold text-sm text-slate-850 dark:text-white mt-1.5 leading-none">
                    {activeExam.title} Schedule
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-800 dark:bg-slate-950">
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-1.5 rounded-md ${
                        viewMode === 'list'
                          ? 'bg-white text-primary-blue shadow-xs dark:bg-slate-900'
                          : 'text-slate-450'
                      }`}
                      title="List View"
                    >
                      <List className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('calendar')}
                      className={`p-1.5 rounded-md ${
                        viewMode === 'calendar'
                          ? 'bg-white text-primary-blue shadow-xs dark:bg-slate-900'
                          : 'text-slate-450'
                      }`}
                      title="Calendar View"
                    >
                      <Calendar className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    onClick={() => setActiveScheduleExamId(null)}
                    className="p-1.5 rounded-lg bg-slate-105 text-slate-500 hover:bg-slate-200 cursor-pointer focus:outline-none dark:bg-slate-800 dark:hover:bg-slate-750"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              {/* Roster Contents */}
              <div className="flex-grow p-5 overflow-y-auto space-y-6">
                <div className="p-4 rounded-xl bg-white border border-slate-100 dark:bg-slate-950 dark:border-slate-850 text-xs flex gap-2.5 items-start">
                  <Clock className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-750 dark:text-slate-350">Notice:</span> Bring your student ID card and official stationery items to the venue rooms. Calculators are permitted only for Physics examinations.
                  </div>
                </div>

                {viewMode === 'list' ? (
                  <ExamScheduleTable slots={activeSchedule?.slots || []} />
                ) : (
                  <ExamCalendar slots={activeSchedule?.slots || []} examTitle={activeExam.title} />
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
