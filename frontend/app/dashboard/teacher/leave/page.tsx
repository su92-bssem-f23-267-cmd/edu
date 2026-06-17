'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLeaveStore } from '@/store/leaveStore';
import { useAuthStore } from '@/store/authStore';
import { LeaveRequestForm } from '@/components/leave/leave-form';
import { LeaveCard } from '@/components/leave/leave-card';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Plus, Calendar, CheckSquare, ListFilter, Inbox } from 'lucide-react';
import { toast } from 'sonner';

export default function TeacherLeavePage() {
  const { user } = useAuthStore();
  const { leaves, cancelLeaveRequest } = useLeaveStore();

  const [filterStatus, setFilterStatus] = useState<string>('all');

  const teacherId = user?.id || 'usr_3';

  // Get leaves requested by this teacher
  const myLeaves = leaves.filter((leave) => leave.requesterId === teacherId);

  // Filter local logs
  const filteredLeaves = myLeaves.filter((leave) => {
    return filterStatus === 'all' || leave.status === filterStatus;
  });

  const handleCancel = (id: string) => {
    cancelLeaveRequest(id);
    toast.success('Your leave request has been cancelled.');
  };

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-5 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/teacher/attendance" passHref>
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full border border-slate-100 bg-white/50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/50">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <span className="text-3xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Teacher Panel</span>
            <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none mt-0.5">
              Personal Leave Requests
            </h1>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Side: Submit Request */}
        <div className="lg:col-span-1 space-y-4">
          <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <CheckSquare className="h-4 w-4 text-blue-500" />
                Submit New Request
              </CardTitle>
              <CardDescription className="text-3xs text-slate-500">
                Register a personal leave request. Approval requires review by administration.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              <LeaveRequestForm />
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Requests History */}
        <div className="lg:col-span-2 space-y-4">
          {/* Header query filter */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h3 className="text-sm font-bold text-slate-850 dark:text-slate-100 flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-blue-500" />
              Request Approval Log
            </h3>
            
            <div className="flex items-center gap-1.5">
              <span className="text-3xs font-bold text-slate-400 uppercase">Filter:</span>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-850 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 focus:outline-none"
              >
                <option value="all">All Logs</option>
                <option value="Pending">Pending Only</option>
                <option value="Approved">Approved Only</option>
                <option value="Rejected">Rejected Only</option>
              </select>
            </div>
          </div>

          {/* Cards List */}
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1 no-scrollbar">
            {filteredLeaves.length > 0 ? (
              filteredLeaves.map((leave) => (
                <LeaveCard
                  key={leave.id}
                  leave={leave}
                  onCancel={handleCancel}
                  isAdminView={false}
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-slate-200 rounded-2xl bg-white/50 dark:border-slate-800 dark:bg-slate-950/40">
                <Inbox className="h-8 w-8 text-slate-350 mb-2" />
                <h5 className="font-extrabold text-slate-700 dark:text-slate-350 text-sm">No Personal Leaves</h5>
                <p className="text-xs text-slate-400 max-w-xs mt-1">
                  You have not submitted any leave requests matching the selected filter category.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
