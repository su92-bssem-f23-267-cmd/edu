'use client';

import React from 'react';
import { LeaveStatus, LeaveType } from '@/types/attendance';
import { cn } from '@/lib/utils';

interface LeaveStatusBadgeProps {
  status: LeaveStatus;
  className?: string;
}

export const LeaveStatusBadge: React.FC<LeaveStatusBadgeProps> = ({ status, className }) => {
  const styles: Record<LeaveStatus, string> = {
    Pending: 'bg-amber-50 text-amber-700 border-amber-200/50 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/50',
    Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200/50 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50',
    Rejected: 'bg-rose-50 text-rose-700 border-rose-200/50 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900/50',
  };

  return (
    <span
      className={cn('inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full border transition-all duration-300', styles[status], className)}
    >
      {status}
    </span>
  );
};

interface LeaveTypeBadgeProps {
  type: LeaveType;
  className?: string;
}

export const LeaveTypeBadge: React.FC<LeaveTypeBadgeProps> = ({ type, className }) => {
  const styles: Record<LeaveType, string> = {
    Sick: 'bg-sky-50 text-sky-700 border-sky-200/50 dark:bg-sky-950/30 dark:text-sky-400 dark:border-sky-900/50',
    Casual: 'bg-violet-50 text-violet-700 border-violet-200/50 dark:bg-violet-950/30 dark:text-violet-400 dark:border-violet-900/50',
    Medical: 'bg-teal-50 text-teal-700 border-teal-200/50 dark:bg-teal-950/30 dark:text-teal-400 dark:border-teal-900/50',
    Other: 'bg-slate-50 text-slate-700 border-slate-200/50 dark:bg-slate-900/50 dark:text-slate-400 dark:border-slate-800/50',
  };

  return (
    <span
      className={cn('inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-md border transition-all duration-300', styles[type], className)}
    >
      {type}
    </span>
  );
};
