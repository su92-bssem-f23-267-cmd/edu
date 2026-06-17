import React from 'react';
import { cn } from '@/lib/utils';

interface GradeBadgeProps {
  grade: string;
  className?: string;
}

export const GradeBadge: React.FC<GradeBadgeProps> = ({ grade, className }) => {
  const getColors = (val: string) => {
    switch (val.toUpperCase()) {
      case 'A+':
        return 'bg-emerald-50 text-emerald-700 border-emerald-250 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30';
      case 'A':
        return 'bg-green-50 text-green-700 border-green-250 dark:bg-green-950/20 dark:text-green-400 dark:border-green-900/30';
      case 'B+':
        return 'bg-cyan-50 text-cyan-700 border-cyan-250 dark:bg-cyan-950/20 dark:text-cyan-400 dark:border-cyan-900/30';
      case 'B':
        return 'bg-blue-50 text-blue-700 border-blue-250 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/30';
      case 'C+':
        return 'bg-indigo-50 text-indigo-700 border-indigo-250 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/30';
      case 'C':
        return 'bg-amber-50 text-amber-700 border-amber-250 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30';
      case 'D':
        return 'bg-orange-50 text-orange-700 border-orange-250 dark:bg-orange-950/20 dark:text-orange-400 dark:border-orange-900/30';
      case 'F':
      default:
        return 'bg-rose-50 text-rose-700 border-rose-250 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30';
    }
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-black border uppercase tracking-wider',
        getColors(grade),
        className
      )}
    >
      {grade}
    </span>
  );
};

export default GradeBadge;
