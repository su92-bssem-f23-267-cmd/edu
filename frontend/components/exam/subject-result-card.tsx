import React from 'react';
import { SubjectResult } from '@/types/exam';
import { GradeBadge } from './grade-badge';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SubjectResultCardProps {
  subject: SubjectResult;
}

export const SubjectResultCard: React.FC<SubjectResultCardProps> = ({ subject }) => {
  const percentage = Number(((subject.obtainedMarks / subject.totalMarks) * 100).toFixed(1));
  const isPass = subject.passStatus === 'Pass';

  return (
    <div className="flex flex-col p-4 rounded-2xl border border-slate-100 bg-white/40 backdrop-blur-xs shadow-sm hover:shadow-md transition-shadow dark:border-slate-800 dark:bg-slate-950/40">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
            {subject.subjectName}
          </h4>
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mt-0.5">
            Subject Marks Sheet
          </span>
        </div>
        <div className="flex items-center gap-2">
          <GradeBadge grade={subject.grade} />
          <div
            className={cn(
              'h-6 w-6 rounded-full flex items-center justify-center border shrink-0',
              isPass
                ? 'bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-900/35 dark:text-emerald-400'
                : 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/35 dark:text-rose-400'
            )}
          >
            {isPass ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-b border-slate-100/60 py-3 dark:border-slate-800/60 text-center">
        <div>
          <span className="text-3xs uppercase tracking-widest text-slate-400 font-black">Score</span>
          <p className="text-sm font-extrabold text-slate-700 dark:text-slate-300 mt-0.5">
            {subject.obtainedMarks} <span className="text-slate-450 font-normal">/ {subject.totalMarks}</span>
          </p>
        </div>
        <div>
          <span className="text-3xs uppercase tracking-widest text-slate-400 font-black">Percentage</span>
          <p className="text-sm font-extrabold text-slate-700 dark:text-slate-300 mt-0.5">
            {percentage}%
          </p>
        </div>
        <div>
          <span className="text-3xs uppercase tracking-widest text-slate-400 font-black">Status</span>
          <p
            className={cn(
              'text-xs font-black uppercase tracking-wider mt-1 inline-block',
              isPass ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
            )}
          >
            {subject.passStatus}
          </p>
        </div>
      </div>

      {subject.remarks && (
        <div className="mt-3">
          <span className="text-3xs uppercase tracking-widest text-slate-400 font-black block">Teacher Remarks</span>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 italic font-medium leading-snug">
            &ldquo;{subject.remarks}&rdquo;
          </p>
        </div>
      )}
    </div>
  );
};

export default SubjectResultCard;
