'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLeaveStore } from '@/store/leaveStore';
import { LeaveCard } from '@/components/leave/leave-card';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Clock, CheckCircle2, XCircle, Inbox, FileText } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminLeavePage() {
  const { leaves, approveLeaveRequest, rejectLeaveRequest } = useLeaveStore();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const handleApprove = (id: string) => {
    approveLeaveRequest(id);
    toast.success('Leave request has been approved successfully.');
  };

  const handleReject = (id: string, reason: string) => {
    rejectLeaveRequest(id, reason);
    toast.success('Leave request has been rejected.');
  };

  // Filter leaves
  const filteredLeaves = leaves.filter((leave) => {
    const matchStatus = statusFilter === 'all' || leave.status === statusFilter;
    const matchType = typeFilter === 'all' || leave.leaveType === typeFilter;
    return matchStatus && matchType;
  });

  // Calculate quick metrics
  const total = leaves.length;
  const pending = leaves.filter((l) => l.status === 'Pending').length;
  const approved = leaves.filter((l) => l.status === 'Approved').length;
  const rejected = leaves.filter((l) => l.status === 'Rejected').length;

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-100 pb-5 dark:border-slate-800">
        <Link href="/dashboard/admin/attendance" passHref>
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full border border-slate-100 bg-white/50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/50">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <span className="text-3xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Administration</span>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none mt-0.5">
            Leave Approval Center
          </h1>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-slate-100 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-950">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-2xs font-semibold text-slate-400 uppercase">Awaiting Action</span>
              <h3 className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-0.5">{pending} pending</h3>
            </div>
            <Clock className="h-5 w-5 text-amber-500" />
          </CardContent>
        </Card>

        <Card className="border-slate-100 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-950">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-2xs font-semibold text-slate-400 uppercase">Approved Leaves</span>
              <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{approved} requests</h3>
            </div>
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          </CardContent>
        </Card>

        <Card className="border-slate-100 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-950">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-2xs font-semibold text-slate-400 uppercase">Rejected Files</span>
              <h3 className="text-lg font-bold text-rose-600 dark:text-rose-400 mt-0.5">{rejected} requests</h3>
            </div>
            <XCircle className="h-5 w-5 text-rose-500" />
          </CardContent>
        </Card>
      </div>

      {/* Filters bar */}
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-100 bg-white/50 p-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/50">
        <div className="flex flex-col gap-1.5 min-w-[140px] flex-1 sm:flex-initial">
          <Label htmlFor="status-filter" className="text-2xs font-bold uppercase tracking-wider text-slate-400">
            Request Status
          </Label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-850 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 focus:outline-none"
          >
            <option value="all">All Request Statuses</option>
            <option value="Pending">Pending Approvals</option>
            <option value="Approved">Approved Requests</option>
            <option value="Rejected">Rejected Records</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5 min-w-[140px] flex-1 sm:flex-initial">
          <Label htmlFor="type-filter" className="text-2xs font-bold uppercase tracking-wider text-slate-400">
            Leave Category
          </Label>
          <select
            id="type-filter"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-850 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 focus:outline-none"
          >
            <option value="all">All Leave Types</option>
            <option value="Sick">Sick Leave</option>
            <option value="Casual">Casual Leave</option>
            <option value="Medical">Medical Leave</option>
            <option value="Other">Other Reasons</option>
          </select>
        </div>
      </div>

      {/* Requests list */}
      <div className="space-y-4">
        {filteredLeaves.length > 0 ? (
          filteredLeaves.map((leave) => (
            <LeaveCard
              key={leave.id}
              leave={leave}
              onApprove={handleApprove}
              onReject={handleReject}
              isAdminView={true}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center p-16 text-center border border-dashed border-slate-200 rounded-2xl bg-white/50 dark:border-slate-800 dark:bg-slate-950/40">
            <Inbox className="h-10 w-10 text-slate-300 mb-2 animate-bounce" />
            <h5 className="font-extrabold text-slate-700 dark:text-slate-350 text-sm">No Leave Files Found</h5>
            <p className="text-xs text-slate-400 max-w-xs mt-1">
              There are no leave requests registered under the selected status/type filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
