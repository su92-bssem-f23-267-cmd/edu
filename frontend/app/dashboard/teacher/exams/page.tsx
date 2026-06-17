'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExamCard } from '@/components/exam/exam-card';
import { ExamScheduleTable } from '@/components/exam/exam-schedule-table';
import { ExamCalendar } from '@/components/exam/exam-calendar';
import { useExamStore } from '@/store/examStore';
import { useClassStore } from '@/store/classStore';
import { Search, Calendar, List, SlidersHorizontal, ArrowLeft, Clock, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';

export default function TeacherExamsPage() {
  const { exams, getScheduleByExamId } = useExamStore();
  const { classes } = useClassStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('all');
  
  // Drawer/Modal schedule viewer state
  const [activeScheduleExamId, setActiveScheduleExamId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  const handleScheduleClick = (examId: string) => {
    setActiveScheduleExamId(examId);
  };

  const activeExam = exams.find((e) => e.id === activeScheduleExamId);
  const activeSchedule = activeScheduleExamId ? getScheduleByExamId(activeScheduleExamId) : null;
  const activeClassName = activeExam
    ? classes.find((c) => c.id === activeExam.classId)?.name || 'Grade 11'
    : '';

  // Filter exams (Teachers only see non-Draft exams: Scheduled, Ongoing, Completed, Published)
  const visibleExams = exams.filter((e) => e.status !== 'Draft');

  const filteredExams = visibleExams.filter((exam) => {
    const matchesSearch = exam.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (exam.description && exam.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesClass = selectedClassId === 'all' || exam.classId === selectedClassId;
    return matchesSearch && matchesClass;
  });

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Title Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-5 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Faculty Exam Schedule
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            View upcoming examinations, review invigilation details, and track exam timetables.
          </p>
        </div>
      </div>

      {/* Filter and search bar */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between p-4 rounded-2xl border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
        <div className="relative w-full md:max-w-xs">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <Input
            placeholder="Search exams..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 text-xs h-9 border-slate-200 dark:border-slate-800"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Class Filter:</span>
          </div>

          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="py-1.5 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 text-slate-700 dark:text-slate-200"
          >
            <option value="all">All Classes</option>
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.name} ({cls.section})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid of Exams */}
      {filteredExams.length === 0 ? (
        <Card className="border-dashed border-slate-200 dark:border-slate-850 p-12 text-center flex flex-col items-center justify-center gap-3">
          <Calendar className="h-10 w-10 text-slate-350" />
          <div>
            <h4 className="font-bold text-slate-700 dark:text-slate-300">No scheduled exams</h4>
            <p className="text-xs text-slate-500 mt-1">There are no examinations published for your classes at this time.</p>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredExams.map((exam) => (
            <motion.div
              key={exam.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <ExamCard exam={exam} onScheduleClick={handleScheduleClick} />
            </motion.div>
          ))}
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
                    {activeExam.title} ({activeClassName})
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
                          : 'text-slate-455'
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
                    <span className="font-bold text-slate-750 dark:text-slate-300">Duty Notice:</span> Please arrive at the examination venue at least 15 minutes before the scheduled start time. Ensure you have the subject question papers ready.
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
