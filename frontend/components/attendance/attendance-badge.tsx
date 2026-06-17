'use client';

import React from 'react';
import { twMerge } from 'tailwind-merge';
import { AttendanceStatus } from '../../types/attendance';

interface AttendanceStatusBadgeProps {
  status: AttendanceStatus;
  className?: string;
}

export const AttendanceStatusBadge: React.FC<AttendanceStatusBadgeProps> = ({ status, className }) => {
  const statusStyles: Record<AttendanceStatus, { container: string; dot: string }> = {
    Present: {
      container: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
    },
    Absent: {
      container: 'bg-rose-50 text-rose-800 border-rose-200',
      dot: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]'
    },
    Late: {
      container: 'bg-amber-50 text-amber-805 border-amber-200',
      dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]'
    },
    Excused: {
      container: 'bg-sky-50 text-sky-800 border-sky-200',
      dot: 'bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.5)]'
    }
  };

  const activeStyle = statusStyles[status] || statusStyles.Present;

  return (
    <span
      className={twMerge(
        'px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg border inline-flex items-center gap-1.5 shadow-sm transition-all select-none',
        activeStyle.container,
        className
      )}
    >
      <span className={twMerge('w-1.5 h-1.5 rounded-full shrink-0', activeStyle.dot)} />
      {status}
    </span>
  );
};

export default AttendanceStatusBadge;
