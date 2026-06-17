'use client';

import React from 'react';
import { SecurityCard } from '@/components/profile/security-card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ProfileSecurityPage() {
  const router = useRouter();

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-2xl mx-auto">
      {/* Title Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Account Security Settings
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage your credentials, browser sessions, and auth options.
          </p>
        </div>
        
        <button
          onClick={() => router.push('/dashboard/profile')}
          className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900 shadow-2xs cursor-pointer"
        >
          <ArrowLeft size={14} />
          Profile
        </button>
      </div>

      <SecurityCard />
    </div>
  );
}
