'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ResultFilterBar } from '@/components/exam/result-filter-bar';
import { MarksEntryTable } from '@/components/exam/marks-entry-table';
import { useExamStore } from '@/store/examStore';
import { useClassStore } from '@/store/classStore';
import { useSubjectStore } from '@/store/subjectStore';
import { useStudentStore } from '@/store/studentStore';
import { useResultStore } from '@/store/resultStore';
import { StudentMarkEntry, ExamMarksSubmission } from '@/types/exam';
import { ChevronLeft, Info, HelpCircle, PenTool } from 'lucide-react';
import { Button } from '@/components/ui/button';

function MarksEntryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { exams } = useExamStore();
  const { classes } = useClassStore();
  const { subjects } = useSubjectStore();
  const { students } = useStudentStore();
  
  const {
    submitMarks,
    getSubmissionRoster,
  } = useResultStore();

  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Set default state or check search parameters
  useEffect(() => {
    const pExam = searchParams.get('examId');
    const pClass = searchParams.get('classId');
    const pSubject = searchParams.get('subjectId');

    if (pExam) setSelectedExamId(pExam);
    else if (exams.length > 0 && !selectedExamId) setSelectedExamId(exams[0].id);

    if (pClass) setSelectedClassId(pClass);
    else if (classes.length > 0 && !selectedClassId) setSelectedClassId(classes[0].id);

    if (pSubject) setSelectedSubjectId(pSubject);
    else if (subjects.length > 0 && !selectedSubjectId) setSelectedSubjectId(subjects[0].id);
  }, [exams, classes, subjects, searchParams]);

  // Query students in class
  const classStudents = selectedClassId
    ? students.filter((s) => s.classId === selectedClassId)
    : [];

  // Query existing roster
  const existingRoster = selectedExamId && selectedClassId && selectedSubjectId
    ? getSubmissionRoster(selectedExamId, selectedClassId, selectedSubjectId)
    : undefined;

  const handleSave = async (payload: StudentMarkEntry[], isDraft: boolean) => {
    if (!selectedExamId || !selectedClassId || !selectedSubjectId) return;
    
    setIsLoading(true);

    const subjectName = subjects.find((s) => s.id === selectedSubjectId)?.name || 'Subject';

    const submissionData = {
      examId: selectedExamId,
      classId: selectedClassId,
      subjectId: selectedSubjectId,
      subjectName,
      isDraft,
      marks: payload,
      submittedBy: 'Prof. Alan Turing', // Mock logged-in teacher
    };

    try {
      submitMarks(submissionData);
      alert(
        isDraft
          ? 'Mock: Marks draft saved successfully!'
          : 'Mock: Marks roster submitted successfully!'
      );
      router.push('/dashboard/teacher/results');
    } catch (e) {
      alert('Failed to save marks sheet.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-5xl mx-auto">
      {/* Title Header Section */}
      <div className="flex items-center gap-3 border-b border-slate-100 pb-5 dark:border-slate-800">
        <Button
          size="icon"
          variant="ghost"
          onClick={() => router.push('/dashboard/teacher/results')}
          className="h-8 w-8 text-slate-500 hover:text-slate-850 hover:bg-slate-100 dark:text-slate-450 dark:hover:text-white dark:hover:bg-slate-900 rounded-lg shrink-0 cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            Roster Marks Sheet Entry
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Enter marks for individual subject papers and save drafts or commit final grades.
          </p>
        </div>
      </div>

      {/* Filter Options */}
      <ResultFilterBar
        selectedExamId={selectedExamId}
        selectedClassId={selectedClassId}
        selectedSubjectId={selectedSubjectId}
        onExamChange={setSelectedExamId}
        onClassChange={setSelectedClassId}
        onSubjectChange={setSelectedSubjectId}
        showSubjectFilter={true}
      />

      {/* Roster Entry Section */}
      {!selectedExamId || !selectedClassId || !selectedSubjectId ? (
        <Card className="p-8 text-center text-slate-500 text-xs">
          Please select an Exam, Class, and Subject above.
        </Card>
      ) : classStudents.length === 0 ? (
        <Card className="border-dashed border-slate-200 dark:border-slate-850 p-12 text-center flex flex-col items-center justify-center gap-3">
          <HelpCircle className="h-8 w-8 text-slate-300" />
          <div>
            <h4 className="font-bold text-slate-700 dark:text-slate-350">No students enrolled</h4>
            <p className="text-xs text-slate-500 mt-1">There are no students enrolled in the selected class cohort.</p>
          </div>
        </Card>
      ) : (
        <Card className="border-slate-100 bg-white/80 shadow-md backdrop-blur-md dark:border-slate-850 dark:bg-slate-950/80 rounded-3xl">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-550 flex items-center gap-1.5">
                  <PenTool className="h-4 w-4 text-blue-500" />
                   Roster Sheet: {subjects.find((s) => s.id === selectedSubjectId)?.name} (Max: 100 Marks)
                </CardTitle>
                <CardDescription className="text-3xs mt-1">
                  Editing values for {classStudents.length} students. {existingRoster?.isDraft ? 'Loaded saved draft.' : ''}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-5">
            {existingRoster && !existingRoster.isDraft && (
              <div className="mb-4 p-3.5 rounded-xl bg-amber-50 border border-amber-100 text-xs text-amber-800 flex gap-2 items-start dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-400">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Locked Sheet:</span> This roster marks sheet has already been fully submitted and locked from further changes.
                </div>
              </div>
            )}
            
            <MarksEntryTable
              students={classStudents}
              totalMarks={100}
              initialMarks={existingRoster?.marks}
              onSave={handleSave}
              isLoading={isLoading}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function TeacherMarksEntryPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center">
        <span className="text-xs text-slate-400 animate-pulse">Loading Marks Sheet Entry...</span>
      </div>
    }>
      <MarksEntryContent />
    </Suspense>
  );
}
