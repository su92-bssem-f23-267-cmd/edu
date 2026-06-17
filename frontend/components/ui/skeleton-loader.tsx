import React from 'react';
import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className }) => {
  return (
    <div
      className={cn(
        'animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800/80',
        className
      )}
    />
  );
};

interface SkeletonLoaderProps {
  type: 'card' | 'table' | 'chart' | 'list' | 'profile' | 'form';
  count?: number;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ type, count = 3 }) => {
  switch (type) {
    case 'card':
      return (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: count }).map((_, idx) => (
            <div key={idx} className="border border-slate-100 dark:border-slate-800/80 rounded-2xl p-5 bg-white/70 dark:bg-slate-950/70 space-y-4">
              <div className="flex justify-between items-center">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-12" />
              </div>
              <Skeleton className="h-6 w-3/4" />
              <div className="space-y-2 pt-2">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-5/6" />
              </div>
              <div className="flex gap-2 pt-2">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-8 ml-auto" />
              </div>
            </div>
          ))}
        </div>
      );

    case 'table':
      return (
        <div className="border border-slate-100 dark:border-slate-805 bg-white/70 dark:bg-slate-950/70 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-8 w-24 ml-auto" />
          </div>
          <div className="p-5 space-y-4">
            <div className="flex gap-4 border-b border-slate-100 dark:border-slate-800 pb-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-4 flex-1" />
              ))}
            </div>
            {Array.from({ length: count }).map((_, idx) => (
              <div key={idx} className="flex gap-4 items-center">
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        </div>
      );

    case 'chart':
      return (
        <div className="border border-slate-100 dark:border-slate-800 rounded-3xl p-5 bg-white/70 dark:bg-slate-950/70 space-y-5">
          <div className="space-y-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-48" />
          </div>
          <div className="h-52 flex items-end justify-between gap-3 pt-6 px-4">
            {Array.from({ length: 12 }).map((_, i) => {
              const heights = ['h-16', 'h-24', 'h-36', 'h-48', 'h-28', 'h-40', 'h-20', 'h-44', 'h-12', 'h-32', 'h-24', 'h-40'];
              return (
                <Skeleton key={i} className={cn('w-full rounded-t-lg', heights[i % heights.length])} />
              );
            })}
          </div>
          <div className="flex justify-center gap-6 pt-3">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      );

    case 'list':
      return (
        <div className="space-y-3">
          {Array.from({ length: count }).map((_, idx) => (
            <div key={idx} className="p-4 border border-slate-100 dark:border-slate-800 rounded-xl bg-white/70 dark:bg-slate-950/70 flex gap-4 items-center">
              <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
              <div className="flex-grow space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-1/4" />
              </div>
              <Skeleton className="h-6 w-16" />
            </div>
          ))}
        </div>
      );

    case 'profile':
      return (
        <div className="space-y-6">
          <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 flex flex-col md:flex-row gap-6 items-center">
            <Skeleton className="h-24 w-24 rounded-2xl shrink-0" />
            <div className="flex-grow space-y-3 text-center md:text-left">
              <Skeleton className="h-6 w-48 mx-auto md:mx-0" />
              <Skeleton className="h-4 w-24 mx-auto md:mx-0" />
              <div className="flex justify-center md:justify-start gap-2 pt-2">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-16" />
              </div>
            </div>
            <Skeleton className="h-10 w-32 md:ml-auto" />
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 md:col-span-2 space-y-4">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-0.5 w-full" />
              <div className="grid gap-4 sm:grid-cols-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="space-y-1.5">
                    <Skeleton className="h-3.5 w-20" />
                    <Skeleton className="h-9 w-full" />
                  </div>
                ))}
              </div>
            </div>
            <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 space-y-4">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-0.5 w-full" />
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex gap-3 items-center">
                  <Skeleton className="h-4 w-4 rounded-full" />
                  <Skeleton className="h-4 flex-grow" />
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case 'form':
      return (
        <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 space-y-6 max-w-2xl mx-auto">
          <div className="space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-3 w-72" />
          </div>
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Skeleton className="h-9 w-20" />
            <Skeleton className="h-9 w-28" />
          </div>
        </div>
      );

    default:
      return <Skeleton className="h-24 w-full" />;
  }
};

export default SkeletonLoader;
