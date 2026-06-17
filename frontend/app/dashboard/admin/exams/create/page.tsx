'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ExamForm } from '@/components/exam/exam-form';
import { useExamStore } from '@/store/examStore';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminExamsCreatePage() {
  const router = useRouter();
  const { addExam } = useExamStore();

  const handleSubmit = (data: any) => {
    addExam(data);
    alert('Mock: Examination created successfully!');
    router.push('/dashboard/admin/exams');
  };

  const handleCancel = () => {
    router.push('/dashboard/admin/exams');
  };

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-2xl mx-auto">
      {/* Title Header Section */}
      <div className="flex items-center gap-3 border-b border-slate-100 pb-5 dark:border-slate-800">
        <Button
          size="icon"
          variant="ghost"
          onClick={handleCancel}
          className="h-8 w-8 text-slate-500 hover:text-slate-850 hover:bg-slate-100 dark:text-slate-450 dark:hover:text-white dark:hover:bg-slate-900 rounded-lg shrink-0 cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            Schedule New Exam
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Define exam parameters, session year, and list of included subjects.
          </p>
        </div>
      </div>

      <Card className="border-slate-100 bg-white/80 shadow-md backdrop-blur-md dark:border-slate-850 dark:bg-slate-950/80 rounded-3xl">
        <CardContent className="p-6">
          <ExamForm onSubmit={handleSubmit} onCancel={handleCancel} />
        </CardContent>
      </Card>
    </div>
  );
}
