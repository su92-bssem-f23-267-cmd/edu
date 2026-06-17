'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { twMerge } from 'tailwind-merge';
import { UserRole } from '../../types';
import { HelpCircle, TrendingUp, TrendingDown } from 'lucide-react';

interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
}

export const PageContainer: React.FC<PageContainerProps> = ({ children, className }) => {
  return (
    <div className={twMerge('max-w-7xl mx-auto space-y-8 animate-fade-in', className)}>
      {children}
    </div>
  );
};

interface DashboardCardProps {
  children: React.ReactNode;
  className?: string;
  hoverScale?: boolean;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  children,
  className,
  hoverScale = true,
}) => {
  return (
    <motion.div
      whileHover={hoverScale ? { y: -4, transition: { duration: 0.2 } } : {}}
      className={twMerge(
        'glass-panel bg-white p-6 rounded-2xl border border-white hover:shadow-glass-hover transition-all duration-300',
        className
      )}
    >
      {children}
    </motion.div>
  );
};

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  action,
  className,
}) => {
  return (
    <div className={twMerge('flex justify-between items-center mb-6', className)}>
      <div>
        <h3 className="text-base font-extrabold text-slate-900 tracking-tight">{title}</h3>
        {subtitle && <p className="text-[11px] font-semibold text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};

interface DashboardHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  title,
  description,
  action,
  className,
}) => {
  return (
    <div className={twMerge('flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6', className)}>
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-none">
          {title}
        </h1>
        {description && (
          <p className="text-xs font-semibold text-slate-400 mt-2">
            {description}
          </p>
        )}
      </div>
      {action && <div className="flex items-center gap-3 shrink-0">{action}</div>}
    </div>
  );
};

interface RoleBadgeProps {
  role: UserRole;
  className?: string;
}

export const RoleBadge: React.FC<RoleBadgeProps> = ({ role, className }) => {
  const styles: Record<UserRole, string> = {
    ADMIN: 'bg-blue-100 text-blue-800 border-blue-200',
    TEACHER: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    STUDENT: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    PARENT: 'bg-amber-100 text-amber-800 border-amber-200',
  };

  return (
    <span
      className={twMerge(
        'px-2 py-0.5 text-[9px] font-black uppercase tracking-wider border rounded-lg inline-block',
        styles[role],
        className
      )}
    >
      {role}
    </span>
  );
};

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  description?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  trend,
  description,
  className,
}) => {
  return (
    <DashboardCard className={twMerge('relative overflow-hidden', className)}>
      <div className="flex justify-between items-start">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
            {title}
          </span>
          <h3 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">
            {value}
          </h3>
        </div>
        <div className="w-10 h-10 rounded-xl bg-blue-50 text-primary-blue flex items-center justify-center shadow-inner shrink-0">
          {icon}
        </div>
      </div>

      {(trend || description) && (
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-100/50 text-[10px] font-extrabold">
          {trend && (
            <span
              className={twMerge(
                'flex items-center gap-0.5 px-1.5 py-0.5 rounded',
                trend.isPositive
                  ? 'text-emerald-700 bg-emerald-50'
                  : 'text-red-750 bg-red-50'
              )}
            >
              {trend.isPositive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
              {trend.value}%
            </span>
          )}
          {description && <span className="text-slate-400 font-semibold">{description}</span>}
        </div>
      )}
    </DashboardCard>
  );
};

interface EmptyStateProps {
  message: string;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ message, className }) => {
  return (
    <div className={twMerge('flex flex-col items-center justify-center p-8 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50', className)}>
      <HelpCircle size={32} className="text-slate-400 mb-2" />
      <p className="text-xs font-semibold text-slate-500">{message}</p>
    </div>
  );
};
export default DashboardCard;
