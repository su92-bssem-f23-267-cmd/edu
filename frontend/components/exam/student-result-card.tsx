import React from 'react';
import { StudentResult } from '@/types/exam';
import { GradeBadge } from './grade-badge';
import { Award, Printer, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface StudentResultCardProps {
  result: StudentResult;
  onPrintClick?: (result: StudentResult) => void;
}

export const StudentResultCard: React.FC<StudentResultCardProps> = ({ result, onPrintClick }) => {
  const isPass = result.passStatus === 'Pass';

  return (
    <div className="overflow-hidden border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-950/70 rounded-2xl p-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <span className="text-[10px] font-black text-slate-450 uppercase tracking-widest block">
            {result.examType} Results
          </span>
          <h4 className="font-bold text-slate-800 dark:text-slate-100 mt-0.5">{result.examTitle}</h4>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Student: <span className="font-bold text-slate-700 dark:text-slate-300">{result.studentName}</span> | Roll: {result.rollNumber}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <GradeBadge grade={result.overallGrade} className="text-sm px-2.5 py-1" />
          <span
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-black border uppercase tracking-wider',
              isPass
                ? 'bg-emerald-50 border-emerald-250 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30'
                : 'bg-rose-50 border-rose-250 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30'
            )}
          >
            {isPass ? <CheckCircle className="h-3.5 w-3.5 text-emerald-500" /> : <XCircle className="h-3.5 w-3.5 text-rose-500" />}
            {result.passStatus}
          </span>
        </div>
      </div>

      {/* Details metrics */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 py-2">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-primary-blue dark:bg-blue-950/30 dark:text-blue-400">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Class Position</span>
            <p className="text-base font-extrabold text-slate-800 dark:text-slate-200 mt-0.5">
              #{result.classPosition}
            </p>
          </div>
        </div>

        <div>
          <span className="text-[10px] font-black text-slate-450 uppercase tracking-widest block">Percentage</span>
          <p className="text-xl font-black text-slate-800 dark:text-slate-200 mt-0.5">
            {result.percentage}%
          </p>
        </div>

        <div>
          <span className="text-[10px] font-black text-slate-450 uppercase tracking-widest block">Total Score</span>
          <p className="text-base font-extrabold text-slate-800 dark:text-slate-200 mt-0.5">
            {result.totalObtained} <span className="text-slate-400 font-normal">/ {result.totalPossible}</span>
          </p>
        </div>

        <div>
          <span className="text-[10px] font-black text-slate-450 uppercase tracking-widest block">Session</span>
          <p className="text-xs font-semibold text-slate-650 dark:text-slate-400 mt-1">
            {result.academicSession}
          </p>
        </div>
      </div>

      {/* Teacher Comments */}
      {result.teacherRemarks && (
        <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-100/50 dark:bg-slate-900/40 dark:border-slate-800/50 text-xs">
          <span className="font-bold text-slate-500 dark:text-slate-450 uppercase text-[9px] tracking-wider block mb-1">
            Class Teacher Remarks:
          </span>
          <p className="text-slate-700 dark:text-slate-350 italic font-medium leading-relaxed">
            &ldquo;{result.teacherRemarks}&rdquo;
          </p>
        </div>
      )}

      {/* Bottom Triggers */}
      {onPrintClick && (
        <div className="mt-5 pt-4 border-t border-slate-100/60 dark:border-slate-800/60 flex justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onPrintClick(result)}
            className="text-xs border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-350 dark:hover:bg-slate-900 h-8 gap-1.5 px-3"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Report Card
          </Button>
        </div>
      )}
    </div>
  );
};

export default StudentResultCard;
