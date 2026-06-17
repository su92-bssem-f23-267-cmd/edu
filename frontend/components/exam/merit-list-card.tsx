import React from 'react';
import { StudentResult } from '@/types/exam';
import { GradeBadge } from './grade-badge';
import { Trophy, Star, Award, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MeritListCardProps {
  results: StudentResult[];
}

export const MeritListCard: React.FC<MeritListCardProps> = ({ results }) => {
  // Sort and take top 5
  const topAchievers = [...results]
    .filter((r) => r.isPublished && r.passStatus === 'Pass')
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 5);

  if (topAchievers.length === 0) {
    return (
      <div className="text-center p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white/40 dark:bg-slate-950/40">
        <p className="text-sm text-slate-500">No merit list entries calculated yet.</p>
      </div>
    );
  }

  const getTrophyColor = (index: number) => {
    switch (index) {
      case 0:
        return 'text-amber-500 bg-amber-50 dark:bg-amber-950/20'; // Gold
      case 1:
        return 'text-slate-450 bg-slate-50 dark:bg-slate-900/40'; // Silver
      case 2:
        return 'text-orange-500 bg-orange-50 dark:bg-orange-950/20'; // Bronze
      default:
        return 'text-blue-500 bg-blue-50 dark:bg-blue-950/20';
    }
  };

  return (
    <div className="overflow-hidden border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 rounded-2xl p-5">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3.5 dark:border-slate-800 mb-4">
        <div className="p-2 bg-yellow-50 text-yellow-600 rounded-xl dark:bg-yellow-950/20 dark:text-yellow-450 shrink-0">
          <Trophy className="h-5 w-5" />
        </div>
        <div>
          <h4 className="font-extrabold text-slate-850 dark:text-slate-100 text-sm">Class Merit Rankings</h4>
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mt-0.5">
            Top Performing Students
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {topAchievers.map((student, index) => {
          const rank = index + 1;

          return (
            <div
              key={student.studentId}
              className={cn(
                'flex items-center justify-between p-3 rounded-2xl border transition-all',
                rank === 1
                  ? 'bg-amber-50/20 border-amber-100/30 dark:bg-amber-950/5 dark:border-amber-900/10'
                  : 'bg-slate-50/20 border-slate-100 dark:bg-slate-900/10 dark:border-slate-850'
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs shrink-0',
                    getTrophyColor(index)
                  )}
                >
                  {rank <= 3 ? <Trophy className="h-4 w-4" /> : <span>{rank}</span>}
                </div>
                <div>
                  <h5 className="font-bold text-xs text-slate-800 dark:text-slate-100 leading-snug">
                    {student.studentName}
                  </h5>
                  <span className="text-[10px] text-slate-400 font-semibold">{student.rollNumber}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="text-right">
                  <p className="text-xs font-black text-slate-800 dark:text-slate-200 leading-none">
                    {student.percentage}%
                  </p>
                  <span className="text-[9px] text-slate-400 uppercase tracking-widest mt-1 inline-block">Score</span>
                </div>
                <GradeBadge grade={student.overallGrade} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MeritListCard;
