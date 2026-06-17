import React from 'react';
import { cn } from '@/lib/utils';

interface AnalyticsCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: React.ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  className?: string;
}

export const AnalyticsCard: React.FC<AnalyticsCardProps> = ({
  title,
  value,
  description,
  icon,
  trend,
  className,
}) => {
  return (
    <div
      className={cn(
        'overflow-hidden border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-950/70 rounded-2xl p-5 flex items-center justify-between',
        className
      )}
    >
      <div className="space-y-2.5">
        <span className="text-3xs font-extrabold uppercase text-slate-450 dark:text-slate-400 tracking-wider block">
          {title}
        </span>
        <div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white leading-none">
            {value}
          </h3>
          {description && (
            <p className="text-2xs font-semibold text-slate-450 dark:text-slate-400 mt-1.5 leading-none">
              {description}
            </p>
          )}
        </div>

        {trend && (
          <div className="flex items-center gap-1.5 mt-2">
            <span
              className={cn(
                'text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md',
                trend.isPositive
                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400'
                  : 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400'
              )}
            >
              {trend.value}
            </span>
            <span className="text-[9px] text-slate-400 font-bold">vs last month</span>
          </div>
        )}
      </div>

      {icon && (
        <div className="p-3 bg-blue-50 text-primary-blue rounded-2xl dark:bg-blue-950/30 dark:text-blue-400 shrink-0">
          {icon}
        </div>
      )}
    </div>
  );
};

export default AnalyticsCard;
