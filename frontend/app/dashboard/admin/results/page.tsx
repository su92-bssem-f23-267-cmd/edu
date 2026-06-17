'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useResultStore } from '@/store/resultStore';
import { useExamStore } from '@/store/examStore';
import { useClassStore } from '@/store/classStore';
import { ResultFilterBar } from '@/components/exam/result-filter-bar';
import { ResultTable } from '@/components/exam/result-table';
import { MeritListCard } from '@/components/exam/merit-list-card';
import { AnalyticsCard } from '@/components/exam/analytics-card';
import { PerformanceChart } from '@/components/exam/performance-chart';
import { PrintPreviewModal } from '@/components/exam/print-preview-modal';
import { StudentResult } from '@/types/exam';
import { Award, CheckCircle, Percent, Users, AlertCircle, FileSpreadsheet, Eye } from 'lucide-react';

export default function AdminResultsPage() {
  const { exams, fetchExams } = useExamStore();
  const { classes, fetchClasses } = useClassStore();
  
  const {
    results,
    getResultsByExamAndClass,
    publishResult,
    unpublishResult,
    fetchResults,
  } = useResultStore();

  useEffect(() => {
    fetchResults();
    fetchExams();
    fetchClasses();
  }, [fetchResults, fetchExams, fetchClasses]);

  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [activeReportCard, setActiveReportCard] = useState<StudentResult | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Set default filters
  useEffect(() => {
    if (exams.length > 0 && !selectedExamId) {
      setSelectedExamId(exams[0].id);
    }
    if (classes.length > 0 && !selectedClassId) {
      setSelectedClassId(classes[0].id);
    }
  }, [exams, classes, selectedExamId, selectedClassId]);

  const classResults = selectedExamId && selectedClassId
    ? getResultsByExamAndClass(selectedExamId, selectedClassId)
    : [];

  const isAllPublished = classResults.length > 0 && classResults.every((r) => r.isPublished);

  // Calculations
  const totalStudents = classResults.length;
  const passedStudents = classResults.filter((r) => r.passStatus === 'Pass').length;
  const failedStudents = classResults.filter((r) => r.passStatus === 'Fail').length;
  
  const averagePercentage = totalStudents > 0
    ? Number((classResults.reduce((acc, curr) => acc + curr.percentage, 0) / totalStudents).toFixed(1))
    : 0;

  const passRatio = totalStudents > 0 ? Math.round((passedStudents / totalStudents) * 100) : 0;

  const handlePublishToggle = () => {
    if (!selectedExamId || !selectedClassId) return;

    if (isAllPublished) {
      unpublishResult(selectedExamId, selectedClassId);
      alert('Mock: Examination results are now unpublished/hidden from Students and Parents.');
    } else {
      publishResult(selectedExamId, selectedClassId);
      alert('Mock: Examination results are now published and visible to Students and Parents.');
    }
  };

  const handlePreviewReportCard = (result: StudentResult) => {
    setActiveReportCard(result);
    setIsModalOpen(true);
  };

  const handleExportCSV = () => {
    alert('Mock: Results report exported to Excel CSV successfully!');
  };

  // Chart data mappings
  const passFailData = [
    { name: 'Passed', value: passedStudents },
    { name: 'Failed', value: failedStudents },
  ];

  // Class rankings averages comparison data
  const classComparisonData = classes.map((c) => {
    const resList = selectedExamId ? getResultsByExamAndClass(selectedExamId, c.id) : [];
    const avg = resList.length > 0
      ? Number((resList.reduce((acc, curr) => acc + curr.percentage, 0) / resList.length).toFixed(1))
      : 0;
    return {
      name: `${c.name} (${c.section})`,
      percentage: avg,
    };
  });

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Title Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-5 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Result Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Publish examination results, check cohort grades, and generate merit achiever boards.
          </p>
        </div>
        
        {classResults.length > 0 && (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportCSV}
              className="text-xs border-slate-200 text-slate-755 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-350 dark:hover:bg-slate-900 h-9 px-4 gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="h-4 w-4" /> Export Excel
            </Button>
            <Button
              size="sm"
              variant="default"
              onClick={handlePublishToggle}
              className={`text-xs font-semibold h-9 px-4 shadow-sm cursor-pointer ${
                isAllPublished ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isAllPublished ? 'Unpublish Results' : 'Publish Results'}
            </Button>
          </div>
        )}
      </div>

      {/* Filter Section */}
      <ResultFilterBar
        selectedExamId={selectedExamId}
        selectedClassId={selectedClassId}
        onExamChange={setSelectedExamId}
        onClassChange={setSelectedClassId}
      />

      {classResults.length === 0 ? (
        <Card className="border-dashed border-slate-200 dark:border-slate-850 p-12 text-center flex flex-col items-center justify-center gap-3">
          <AlertCircle className="h-10 w-10 text-slate-300 animate-pulse" />
          <div>
            <h4 className="font-bold text-slate-700 dark:text-slate-355">No results logs available</h4>
            <p className="text-xs text-slate-500 mt-1">
              Select a valid exam and class cohort, or wait for the teachers to submit subject marks sheets.
            </p>
          </div>
        </Card>
      ) : (
        <>
          {/* Stats Analytics Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AnalyticsCard
              title="Class Average"
              value={`${averagePercentage}%`}
              description="Mean percent aggregate"
              icon={<Percent className="h-5 w-5" />}
            />
            <AnalyticsCard
              title="Pass Ratio"
              value={`${passRatio}%`}
              description={`${passedStudents} of ${totalStudents} students passed`}
              icon={<CheckCircle className="h-5 w-5 text-emerald-500" />}
            />
            <AnalyticsCard
              title="Student Turnout"
              value={totalStudents}
              description="Evaluations logged"
              icon={<Users className="h-5 w-5" />}
            />
            <AnalyticsCard
              title="Publication Status"
              value={isAllPublished ? 'Published' : 'Hidden'}
              description={isAllPublished ? 'Visible to students' : 'Awaiting publication'}
              icon={<Eye className="h-5 w-5" />}
            />
          </div>

          {/* Charts block */}
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-1 border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 rounded-3xl">
              <CardHeader className="pb-2 border-b border-slate-100 dark:border-slate-800">
                <CardTitle className="text-xs font-black uppercase text-slate-500">Pass/Fail Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex items-center justify-center">
                <PerformanceChart type="pass-fail-ratio" data={passFailData} height={200} />
              </CardContent>
            </Card>

            <Card className="md:col-span-2 border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 rounded-3xl">
              <CardHeader className="pb-2 border-b border-slate-100 dark:border-slate-800">
                <CardTitle className="text-xs font-black uppercase text-slate-500">Cohort Comparisons (Average %)</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <PerformanceChart type="class-ranking" data={classComparisonData} height={200} />
              </CardContent>
            </Card>
          </div>

          {/* Table Grid & Merit rankings split */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-4">
              <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 rounded-3xl">
                <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
                  <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-100">Class Turnout Ledger</CardTitle>
                  <CardDescription className="text-3xs">List of student grades computed for the selected exam.</CardDescription>
                </CardHeader>
                <CardContent className="p-5">
                  <ResultTable results={classResults} onPreviewReportCard={handlePreviewReportCard} />
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <MeritListCard results={classResults} />
            </div>
          </div>
        </>
      )}

      {/* Report Card Modal */}
      <PrintPreviewModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        result={activeReportCard}
      />
    </div>
  );
}
