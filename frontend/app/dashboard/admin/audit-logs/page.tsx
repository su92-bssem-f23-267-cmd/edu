'use client';

import React from 'react';
import { useAuthStore } from '@/store/authStore';
import { AuditLogTable } from '@/components/audit/audit-log-table';
import { Shield, Clock, ShieldAlert } from 'lucide-react';

export default function AdminAuditLogsPage() {
  const { user } = useAuthStore();

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/20 text-rose-550 flex items-center justify-center shadow-inner">
          <ShieldAlert size={32} />
        </div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Permission Denied</h2>
        <p className="text-xs text-slate-500 max-w-xs leading-normal">
          You must be signed in as an Admin to access the system audit timeline log archives.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Title Header */}
      <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl flex items-center gap-2">
          <Shield className="h-7 w-7 text-primary-blue" />
          System Audit Logs
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Monitor system activities chronological logs, check auth entries, and audit database updates.
        </p>
      </div>

      <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 space-y-6">
        <div>
          <h3 className="font-extrabold text-sm text-slate-850 dark:text-slate-100 flex items-center gap-2 leading-none">
            <Clock size={16} className="text-purple-500" />
            Security & Activities Timeline Logs
          </h3>
          <p className="text-3xs text-slate-450 mt-1 leading-normal">Interactive logs list showing IP records, statuses, and module actions.</p>
        </div>

        <hr className="border-slate-100 dark:border-slate-800/80" />

        <AuditLogTable />
      </div>
    </div>
  );
}
