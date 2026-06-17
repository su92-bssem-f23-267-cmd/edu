'use client';

import React, { useState } from 'react';
import { LeaveRequest } from '@/types/attendance';
import { LeaveStatusBadge, LeaveTypeBadge } from './leave-badge';
import { Button } from '@/components/ui/button';
import { Calendar, Phone, Paperclip, Check, X, Ban, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';

interface LeaveCardProps {
  leave: LeaveRequest;
  onApprove?: (id: string) => void;
  onReject?: (id: string, reason: string) => void;
  onCancel?: (id: string) => void;
  isAdminView?: boolean;
}

export const LeaveCard: React.FC<LeaveCardProps> = ({
  leave,
  onApprove,
  onReject,
  onCancel,
  isAdminView = false,
}) => {
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const formattedStartDate = new Date(leave.startDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  
  const formattedEndDate = new Date(leave.endDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const durationDays = Math.ceil(
    (new Date(leave.endDate).getTime() - new Date(leave.startDate).getTime()) / (1000 * 60 * 60 * 24)
  ) + 1;

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rejectReason.trim() && onReject) {
      onReject(leave.id, rejectReason.trim());
      setShowRejectInput(false);
      setRejectReason('');
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="w-full"
    >
      <div className="overflow-hidden border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-950/70 rounded-2xl">
        <div className="p-5">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-slate-800 dark:text-slate-100">{leave.requesterName}</h4>
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {leave.studentName ? `Parent of ${leave.studentName}` : leave.requesterRole}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Created on {new Date(leave.createdAt).toLocaleDateString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <LeaveTypeBadge type={leave.leaveType} />
              <LeaveStatusBadge status={leave.status} />
            </div>
          </div>

          {/* Details Section */}
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-350">
                <Calendar className="h-4 w-4 text-blue-500" />
                <span className="font-medium">
                  {formattedStartDate} {leave.startDate !== leave.endDate && `- ${formattedEndDate}`}
                </span>
                <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-2xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                  {durationDays} {durationDays === 1 ? 'day' : 'days'}
                </span>
              </div>

              <div className="mt-3">
                <span className="text-2xs font-semibold uppercase tracking-wider text-slate-400">Reason</span>
                <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {leave.reason}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <span className="font-semibold">Emergency:</span>
                  <span>{leave.emergencyContact}</span>
                </div>

                {leave.supportingDocumentUrl && (
                  <div className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">
                    <Paperclip className="h-3.5 w-3.5" />
                    <span className="font-semibold">Attached document:</span>
                    <span>View File</span>
                  </div>
                )}
              </div>

              {/* Reject / Denied Notice */}
              {leave.status === 'Rejected' && leave.denialReason && (
                <div className="rounded-lg bg-rose-50/50 p-2.5 text-xs text-rose-700 border border-rose-100/50 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30 flex gap-2 items-start">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
                  <div>
                    <span className="font-bold">Rejection Reason:</span> {leave.denialReason}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-5 flex items-center justify-end gap-2">
            <AnimatePresence>
              {leave.status === 'Pending' && (
                <div className="w-full flex flex-col gap-3">
                  {!showRejectInput ? (
                    <div className="flex justify-end gap-2 w-full">
                      {isAdminView && onApprove && (
                        <>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => onApprove(leave.id)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 h-8 text-xs px-3 shadow-sm"
                          >
                            <Check className="h-3.5 w-3.5" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setShowRejectInput(true)}
                            className="text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-rose-900 dark:hover:bg-rose-950/30 gap-1.5 h-8 text-xs px-3"
                          >
                            <Ban className="h-3.5 w-3.5" /> Reject
                          </Button>
                        </>
                      )}
                      {!isAdminView && onCancel && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onCancel(leave.id)}
                          className="text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 gap-1.5 h-8 text-xs px-3"
                        >
                          <X className="h-3.5 w-3.5" /> Cancel Request
                        </Button>
                      )}
                    </div>
                  ) : (
                    <motion.form
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      onSubmit={handleRejectSubmit}
                      className="flex flex-col gap-2 w-full"
                    >
                      <Input
                        required
                        placeholder="Provide reason for rejection..."
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        className="text-xs h-8"
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          size="xs"
                          variant="ghost"
                          onClick={() => {
                            setShowRejectInput(false);
                            setRejectReason('');
                          }}
                          className="h-7 text-2xs px-2.5 text-slate-500"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          size="xs"
                          variant="destructive"
                          className="h-7 text-2xs px-2.5 bg-rose-600 hover:bg-rose-700 text-white"
                        >
                          Confirm Rejection
                        </Button>
                      </div>
                    </motion.form>
                  )}
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default LeaveCard;
