'use client';

import React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useResultStore } from '@/store/resultStore';
import { useExamStore } from '@/store/examStore';
import { useClassStore } from '@/store/classStore';
import { useSubjectStore } from '@/store/subjectStore';
import { AnalyticsCard } from '@/components/exam/analytics-card';
import { PerformanceChart } from '@/components/exam/performance-chart';
import { CheckCircle, ClipboardList, PenTool, AlertCircle, FileSpreadsheet, Eye, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TeacherResultsPage() {
  const { submissions, results } = useResultStore();
  const { exams } = useExamStore();
  const { classes } = useClassStore();
  const { subjects } = useSubjectStore();

  // Filter submissions by teacher (mocking Alan Turing as active teacher)
  const teacherSubmissions = submissions; // Shows all mock submissions for now

  const draftSubmissions = teacherSubmissions.filter((s) => s.isDraft);
  const completedSubmissions = teacherSubmissions.filter((s) => !s.isDraft);

  // Statistics
  const activeExamsCount = exams.filter((e) => e.status === 'Ongoing' || e.status === 'Scheduled').length;
  
  // Calculate average percentage of published exams
  const publishedResults = results.filter((r) => r.isPublished);
  const averagePercentage = publishedResults.length > 0
    ? Number((publishedResults.reduce((acc, curr) => acc + curr.percentage, 0) / publishedResults.length).toFixed(1))
    : 0;

  // Chart data: Average scores by subject
  const subjectAveragesData = subjects.map((sub) => {
    // Collect all scores in results for this subject
    let sumObtained = 0;
    let sumTotal = 0;
    let count = 0;

    results.forEach((r) => {
      const match = r.subjects.find((s) => s.subjectName.toLowerCase() === sub.name.toLowerCase());
      if (match) {
        sumObtained += match.obtainedMarks;
        sumTotal += match.totalMarks;
        count++;
      }
    });

    const average = count > 0 ? Number(((sumObtained / sumTotal) * 100).toFixed(1)) : 0;
    return {
      name: sub.name,
      obtained: average,
      total: 100, // percentage base
    };
  });

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Title Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-5 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Grades & Marks Console
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Submit marks rosters, edit grade sheets, and check subject success analytics.
          </p>
        </div>
        
        <Link href="/dashboard/teacher/results/marks-entry" passHref>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-9 px-4 shadow-sm gap-1.5 cursor-pointer">
            <PenTool className="h-4 w-4" />
            Enter Student Marks
          </Button>
        </Link>
      </div>

      {/* Stats Analytics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AnalyticsCard
          title="Subjects Managed"
          value={subjects.length}
          description="Assigned lecture rosters"
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <AnalyticsCard
          title="Average Subject Score"
          value={`${averagePercentage}%`}
          description="Aggregate class yield"
          icon={<CheckCircle className="h-5 w-5 text-emerald-500" />}
        />
        <AnalyticsCard
          title="Draft Sheets"
          value={draftSubmissions.length}
          description="Awaiting completion"
          icon={<AlertCircle className="h-5 w-5 text-amber-500" />}
        />
        <AnalyticsCard
          title="Submitted Sheets"
          value={completedSubmissions.length}
          description="Ready for publication"
          icon={<Eye className="h-5 w-5" />}
        />
      </div>

      {/* Subject success comparison Chart */}
      <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 rounded-3xl">
        <CardHeader className="pb-2 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-xs font-black uppercase text-slate-500">Subject Success Rate (%)</CardTitle>
          <CardDescription className="text-3xs">Average scoring metrics across active tuition papers.</CardDescription>
        </CardHeader>
        <CardContent className="p-4">
          <PerformanceChart type="subject-comparison" data={subjectAveragesData} height={230} />
        </CardContent>
      </Card>

      {/* Roster lists grids */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Draft Sheets */}
        <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 rounded-3xl">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-150">Saved Marks Drafts</CardTitle>
            <CardDescription className="text-3xs">Edit and submit these marks sheets to publish grades.</CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            {draftSubmissions.length === 0 ? (
              <div className="text-center py-6 text-slate-500 text-xs font-semibold">No draft marks sheets saved.</div>
            ) : (
              <div className="space-y-3">
                {draftSubmissions.map((sub) => {
                  const examName = exams.find((e) => e.id === sub.examId)?.title || 'Exam';
                  const className = classes.find((c) => c.id === sub.classId)?.name || 'Class';
                  return (
                    <div
                      key={sub.id}
                      className="p-3 border border-slate-100 rounded-xl bg-slate-50/50 flex justify-between items-center text-xs dark:bg-slate-900 dark:border-slate-850"
                    >
                      <div>
                        <h4 className="font-bold text-slate-800 dark:text-slate-200">{sub.subjectName} - {className}</h4>
                        <p className="text-[10px] text-slate-400 mt-1">{examName}</p>
                      </div>
                      <Link href={`/dashboard/teacher/results/marks-entry?examId=${sub.examId}&classId=${sub.classId}&subjectId=${sub.subjectId}`} passHref>
                        <Button size="xs" variant="outline" className="text-2xs h-7 gap-1">
                          Continue
                        </Button>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Submitted Sheets */}
        <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 rounded-3xl">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-150">Submitted Grade Sheets</CardTitle>
            <CardDescription className="text-3xs">Fully submitted marks records (locked from edits).</CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            {completedSubmissions.length === 0 ? (
              <div className="text-center py-6 text-slate-500 text-xs font-semibold">No completed rosters submitted yet.</div>
            ) : (
              <div className="space-y-3">
                {completedSubmissions.map((sub) => {
                  const examName = exams.find((e) => e.id === sub.examId)?.title || 'Exam';
                  const className = classes.find((c) => c.id === sub.classId)?.name || 'Class';
                  return (
                    <div
                      key={sub.id}
                      className="p-3 border border-emerald-100/50 rounded-xl bg-emerald-50/5 flex justify-between items-center text-xs dark:border-emerald-900/10 dark:bg-emerald-950/5"
                    >
                      <div>
                        <h4 className="font-bold text-slate-800 dark:text-slate-200">{sub.subjectName} - {className}</h4>
                        <p className="text-[10px] text-slate-400 mt-1">{examName}</p>
                      </div>
                      <span className="text-[9px] uppercase tracking-wider font-extrabold text-emerald-600 dark:text-emerald-450 bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-100/20 px-2 py-0.5 rounded-md">
                        Submitted
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
