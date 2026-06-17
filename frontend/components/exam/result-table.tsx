import React from 'react';
import { StudentResult } from '@/types/exam';
import { GradeBadge } from './grade-badge';
import { ChevronRight, FileText, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ResultTableProps {
  results: StudentResult[];
  onPreviewReportCard?: (result: StudentResult) => void;
}

export const ResultTable: React.FC<ResultTableProps> = ({
  results,
  onPreviewReportCard,
}) => {
  if (!results || results.length === 0) {
    return (
      <div className="text-center p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
        <p className="text-sm text-slate-500">No results found matching selected filters.</p>
      </div>
    );
  }

  // Sort by percentage/position
  const sorted = [...results].sort((a, b) => b.percentage - a.percentage);

  return (
    <div>
      {/* Desktop Table View */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/75 border-b border-slate-100 text-3xs font-extrabold uppercase tracking-widest text-slate-400 dark:bg-slate-900/50 dark:border-slate-800">
              <th className="py-4 px-5 w-16 text-center">Rank</th>
              <th className="py-4 px-5 w-24">Roll Number</th>
              <th className="py-4 px-5">Student</th>
              <th className="py-4 px-5 w-24 text-center">Score</th>
              <th className="py-4 px-5 w-24 text-center">Percentage</th>
              <th className="py-4 px-5 w-24 text-center">Grade</th>
              <th className="py-4 px-5 w-24 text-center">Status</th>
              {onPreviewReportCard && <th className="py-4 px-5 w-28 text-right">Report Card</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100/60 text-xs text-slate-700 dark:divide-slate-850 dark:text-slate-300">
            {sorted.map((res, index) => {
              const isPass = res.passStatus === 'Pass';
              const rank = index + 1;

              return (
                <tr key={res.studentId} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                  <td className="py-4 px-5 text-center">
                    <span
                      className={cn(
                        'inline-flex items-center justify-center w-6 h-6 rounded-full font-black text-2xs',
                        rank === 1
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                          : rank === 2
                          ? 'bg-slate-150 text-slate-650 dark:bg-slate-800 dark:text-slate-350'
                          : rank === 3
                          ? 'bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400'
                          : 'text-slate-400'
                      )}
                    >
                      {rank}
                    </span>
                  </td>
                  <td className="py-4 px-5 font-bold text-slate-850 dark:text-slate-200">
                    {res.rollNumber}
                  </td>
                  <td className="py-4 px-5 font-semibold text-slate-800 dark:text-slate-100">
                    {res.studentName}
                  </td>
                  <td className="py-4 px-5 text-center font-extrabold text-slate-700 dark:text-slate-300">
                    {res.totalObtained} <span className="text-slate-400 font-normal">/ {res.totalPossible}</span>
                  </td>
                  <td className="py-4 px-5 text-center font-black text-slate-800 dark:text-slate-100">
                    {res.percentage}%
                  </td>
                  <td className="py-4 px-5 text-center">
                    <GradeBadge grade={res.overallGrade} />
                  </td>
                  <td className="py-4 px-5 text-center">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider',
                        isPass ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      )}
                    >
                      {isPass ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                      {res.passStatus}
                    </span>
                  </td>
                  {onPreviewReportCard && (
                    <td className="py-3 px-5 text-right">
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => onPreviewReportCard(res)}
                        className="text-2xs text-blue-600 hover:text-blue-700 hover:bg-blue-50/50 dark:text-blue-400 dark:hover:text-blue-300 h-8 gap-1 inline-flex rounded-lg px-2"
                      >
                        <FileText className="h-3 w-3" /> View
                      </Button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Ranks List view */}
      <div className="grid md:hidden gap-3">
        {sorted.map((res, index) => {
          const rank = index + 1;

          return (
            <div
              key={res.studentId}
              className="p-4 border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 rounded-2xl flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    'inline-flex items-center justify-center w-7 h-7 rounded-full font-black text-xs shrink-0',
                    rank === 1
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                      : rank === 2
                      ? 'bg-slate-150 text-slate-650 dark:bg-slate-800 dark:text-slate-350'
                      : rank === 3
                      ? 'bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400'
                      : 'bg-slate-50 text-slate-400 dark:bg-slate-900'
                  )}
                >
                  {rank}
                </span>
                <div>
                  <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100 leading-snug">
                    {res.studentName}
                  </h4>
                  <span className="text-[10px] text-slate-400 font-semibold">{res.rollNumber}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-xs font-black text-slate-800 dark:text-slate-200 leading-none">
                    {res.percentage}%
                  </p>
                  <span className="text-[9px] text-slate-450 mt-1 inline-block">Grade {res.overallGrade}</span>
                </div>
                {onPreviewReportCard && (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => onPreviewReportCard(res)}
                    className="h-8 w-8 text-slate-450 hover:bg-slate-100 hover:text-slate-700 rounded-lg dark:hover:bg-slate-900"
                    title="View Report Card"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ResultTable;
