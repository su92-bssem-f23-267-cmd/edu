'use client';

import React from 'react';
import { twMerge } from 'tailwind-merge';

interface AttendanceSummaryCardProps {
  title: string;
  value: string | number;
  percentage?: number;
  icon?: React.ReactNode;
  description?: string;
  variant?: 'primary' | 'success' | 'warning' | 'danger';
  className?: string;
}

export const AttendanceSummaryCard: React.FC<AttendanceSummaryCardProps> = ({
  title,
  value,
  percentage,
  icon,
  description,
  variant = 'primary',
  className
}) => {
  const variantStyles = {
    primary: 'bg-blue-50/40 border-blue-100 text-primary-blue',
    success: 'bg-emerald-50/40 border-emerald-100 text-emerald-600',
    warning: 'bg-amber-50/40 border-amber-100 text-amber-600',
    danger: 'bg-rose-50/40 border-rose-100 text-rose-600'
  };

  return (
    <div className={twMerge('p-5 bg-white border border-slate-200 rounded-3xl flex items-center gap-4 shadow-sm relative overflow-hidden', className)}>
      {icon && (
        <div className={twMerge('w-12 h-12 rounded-2xl flex items-center justify-center border', variantStyles[variant])}>
          {icon}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider block">{title}</span>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-xl font-black text-slate-900 leading-none">{value}</span>
          {percentage !== undefined && (
            <span className={twMerge('text-[10px] font-black leading-none px-1.5 py-0.5 rounded', 
              percentage >= 90 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
            )}>
              {percentage}%
            </span>
          )}
        </div>
        {description && (
          <span className="text-[10px] text-slate-450 font-bold block mt-1 truncate">{description}</span>
        )}
      </div>
    </div>
  );
};

export default AttendanceSummaryCard;
