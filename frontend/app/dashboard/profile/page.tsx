'use client';

import React from 'react';
import { useAuthStore } from '@/store/authStore';
import { ProfileCard } from '@/components/profile/profile-card';
import { ActivityTimeline } from '@/components/profile/activity-timeline';
import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { user } = useAuthStore();

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center text-xs font-semibold">
        Please sign in to view your profile console.
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-4xl mx-auto">
      {/* Title Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            My Account Profile
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            View personal directories, track security timeline logs, and edit credentials.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/profile/security" passHref>
            <button className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900 shadow-2xs cursor-pointer">
              <ShieldCheck size={14} className="text-blue-500" />
              Security Settings
            </button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile Details (left 2 cols) */}
        <div className="md:col-span-2 space-y-6">
          <ProfileCard user={user} />
        </div>
        
        {/* Timeline Log (right 1 col) */}
        <div className="space-y-6">
          <ActivityTimeline />
        </div>
      </div>
    </div>
  );
}
