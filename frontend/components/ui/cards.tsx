'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { twMerge } from 'tailwind-merge';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface AnimatedCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const AnimatedCard: React.FC<AnimatedCardProps> = ({
  children,
  className,
  delay = 0,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut', delay }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className={twMerge(
        'glass-panel p-6 rounded-2xl border border-white hover:shadow-glass-hover transition-all duration-300',
        className
      )}
    >
      {children}
    </motion.div>
  );
};

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  description?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  delay?: number;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  description,
  trend,
  delay = 0,
  className,
}) => {
  return (
    <AnimatedCard className={twMerge('relative overflow-hidden', className)} delay={delay}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-semibold text-slate-500 tracking-wide uppercase">
            {title}
          </p>
          <h4 className="text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">
            {value}
          </h4>
        </div>
        <div className="w-12 h-12 rounded-xl bg-blue-50 text-primary-blue flex items-center justify-center shadow-inner">
          {icon}
        </div>
      </div>
      
      {(trend || description) && (
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-100">
          {trend && (
            <span
              className={twMerge(
                'flex items-center text-xs font-bold px-2 py-0.5 rounded-full',
                trend.isPositive
                  ? 'text-emerald-700 bg-emerald-50'
                  : 'text-red-750 bg-red-50'
              )}
            >
              {trend.isPositive ? (
                <TrendingUp size={14} className="mr-0.5 shrink-0" />
              ) : (
                <TrendingDown size={14} className="mr-0.5 shrink-0" />
              )}
              {trend.value}%
            </span>
          )}
          {description && (
            <span className="text-xs font-medium text-slate-400">
              {description}
            </span>
          )}
        </div>
      )}
    </AnimatedCard>
  );
};
