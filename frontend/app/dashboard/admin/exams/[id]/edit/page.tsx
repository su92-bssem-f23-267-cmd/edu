'use client';

import React, { use } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { ExamForm } from '@/components/exam/exam-form';
import { useExamStore } from '@/store/examStore';
import { ChevronLeft, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function AdminExamsEditPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const { getExamById, updateExam } = useExamStore();

  const exam = getExamById(id);

  if (!exam) {
    return (
      <div className="space-y-6 p-4 md:p-6 max-w-2xl mx-auto text-center py-12">
        <AlertCircle className="h-10 w-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800 dark:text-white mt-3">Exam Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">The exam ID does not exist or has been deleted.</p>
        <Button
          onClick={() => router.push('/dashboard/admin/exams')}
          className="mt-4 bg-primary-blue text-white text-xs h-9 px-4"
        >
          Back to Exams
        </Button>
      </div>
    );
  }

  const handleSubmit = (data: any) => {
    updateExam(id, data);
    alert('Mock: Examination updated successfully!');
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
            Edit Examination
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Modify exam title, statuses, sessions, and included subjects list.
          </p>
        </div>
      </div>

      <Card className="border-slate-100 bg-white/80 shadow-md backdrop-blur-md dark:border-slate-850 dark:bg-slate-950/80 rounded-3xl">
        <CardContent className="p-6">
          <ExamForm initialData={exam} onSubmit={handleSubmit} onCancel={handleCancel} />
        </CardContent>
      </Card>
    </div>
  );
}
