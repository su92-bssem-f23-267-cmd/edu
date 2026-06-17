'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useResultStore } from '@/store/resultStore';
import { StudentResultCard } from '@/components/exam/student-result-card';
import { SubjectResultCard } from '@/components/exam/subject-result-card';
import { PerformanceChart } from '@/components/exam/performance-chart';
import { PrintPreviewModal } from '@/components/exam/print-preview-modal';
import { StudentResult } from '@/types/exam';
import { Award, TrendingUp, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function StudentResultsPage() {
  const { getResultsByStudentId } = useResultStore();
  
  // Student Emily Watson's ID
  const studentId = 'usr_4';
  const studentResults = getResultsByStudentId(studentId);

  const [activeReportCard, setActiveReportCard] = useState<StudentResult | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handlePrintClick = (result: StudentResult) => {
    setActiveReportCard(result);
    setIsModalOpen(true);
  };

  // Compile line chart trend data
  const trendData = [...studentResults]
    .sort((a, b) => new Date(a.publishedAt || '').getTime() - new Date(b.publishedAt || '').getTime())
    .map((r) => ({
      name: r.examType,
      percentage: r.percentage,
    }));

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Title Header Section */}
      <div className="border-b border-slate-100 pb-5 dark:border-slate-800">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          My Academic Performance
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          View published examination marks sheets, track term averages, and export digital report cards.
        </p>
      </div>

      {studentResults.length === 0 ? (
        <Card className="border-dashed border-slate-200 dark:border-slate-850 p-12 text-center flex flex-col items-center justify-center gap-3">
          <AlertCircle className="h-10 w-10 text-slate-350" />
          <div>
            <h4 className="font-bold text-slate-700 dark:text-slate-300">No published results</h4>
            <p className="text-xs text-slate-500 mt-1">Examinations results have not been published by the administration yet.</p>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left / Middle: Overall Card and Subjects List */}
          <div className="lg:col-span-2 space-y-6">
            {studentResults.map((res) => (
              <div key={res.examId} className="space-y-5">
                {/* Overall Summary Card */}
                <StudentResultCard result={res} onPrintClick={handlePrintClick} />

                {/* Subject breakdown details */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase text-slate-455 tracking-wider block">
                    Subject-wise Grades Breakdown
                  </h4>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {res.subjects.map((sub, idx) => (
                      <motion.div
                        key={`${sub.subjectId}-${idx}`}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.05 }}
                      >
                        <SubjectResultCard subject={sub} />
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right Column: Performance Trend charts */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 rounded-3xl">
              <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800 flex flex-row items-center gap-2">
                <div className="p-1.5 bg-blue-50 text-primary-blue rounded-lg dark:bg-blue-950/20 shrink-0">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle className="text-xs font-black uppercase text-slate-500">Progress Vector</CardTitle>
                  <CardDescription className="text-3xs">Aggregate % tracking across recent terms.</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                {trendData.length > 1 ? (
                  <PerformanceChart type="performance-trend" data={trendData} height={200} />
                ) : (
                  <div className="text-center py-12 text-xs text-slate-400 font-semibold">
                    More evaluations needed to render progress trend vectors.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Digital Report Card Modal */}
      <PrintPreviewModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        result={activeReportCard}
      />
    </div>
  );
}
