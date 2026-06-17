'use client';
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import React from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/store/authStore';
import { useLeaveStore } from '@/store/leaveStore';
import { useStudentStore } from '@/store/studentStore';
import { useParentStore } from '@/store/parentStore';
import { toast } from 'sonner';

import { zodResolver as formResolver } from '@hookform/resolvers/zod';

const leaveFormSchema = z.object({
  studentId: z.string().optional(),
  leaveType: z.enum(['Sick', 'Casual', 'Medical', 'Other']),
  startDate: z.string().min(1, { message: 'Start date is required' }),
  endDate: z.string().min(1, { message: 'End date is required' }),
  reason: z.string().min(10, { message: 'Reason must be at least 10 characters long' }),
  emergencyContact: z.string().min(5, { message: 'Emergency contact is required' }),
  supportingDocument: z.any().optional(),
});

type LeaveFormValues = z.infer<typeof leaveFormSchema>;

interface LeaveFormProps {
  onSuccess?: () => void;
}

export const LeaveRequestForm: React.FC<LeaveFormProps> = ({ onSuccess }) => {
  const { user } = useAuthStore();
  const { submitLeaveRequest } = useLeaveStore();
  const { students } = useStudentStore();
  const { parents } = useParentStore();

  const isParent = user?.role === 'PARENT';

  // Get parent's children if role is PARENT
  const parentRecord = isParent ? parents.find(p => p.id === user?.id) : null;
  const myChildren = parentRecord 
    ? students.filter(s => parentRecord.childrenIds.includes(s.id))
    : [];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<LeaveFormValues>({
    resolver: formResolver(leaveFormSchema) as any,
    defaultValues: {
      studentId: myChildren[0]?.id || '',
      leaveType: 'Sick',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      reason: '',
      emergencyContact: isParent ? parentRecord?.phoneNumber || '' : '',
    },
  });

  const watchStartDate = watch('startDate');

  const onSubmit = async (data: LeaveFormValues) => {
    if (!user) {
      toast.error('You must be logged in to submit a request');
      return;
    }

    try {
      // Basic validation: End date should not be before start date
      if (new Date(data.endDate) < new Date(data.startDate)) {
        toast.error('End date cannot be before start date');
        return;
      }

      let reqStudentId: string | undefined = undefined;
      let reqStudentName: string | undefined = undefined;

      if (isParent) {
        reqStudentId = data.studentId;
        reqStudentName = students.find(s => s.id === data.studentId)?.name || 'Student';
      }

      submitLeaveRequest({
        requesterId: user.id,
        requesterName: user.name || 'User',
        requesterRole: user.role as 'TEACHER' | 'STUDENT' | 'PARENT',
        studentId: reqStudentId,
        studentName: reqStudentName,
        leaveType: data.leaveType,
        startDate: data.startDate,
        endDate: data.endDate,
        reason: data.reason,
        emergencyContact: data.emergencyContact,
        supportingDocumentUrl: data.supportingDocument ? 'document_placeholder.pdf' : undefined,
      });

      toast.success('Leave request submitted successfully');
      reset();
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      toast.error('Error submitting leave request');
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* If Parent, choose student */}
      {isParent && myChildren.length > 0 && (
        <div className="space-y-1">
          <label htmlFor="studentId" className="text-xs font-semibold text-slate-500">Select Child</label>
          <select
            id="studentId"
            {...register('studentId')}
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
          >
            {myChildren.map((child) => (
              <option key={child.id} value={child.id}>
                {child.name} ({child.rollNumber})
              </option>
            ))}
          </select>
          {errors.studentId && (
            <p className="text-xs font-semibold text-rose-500">{errors.studentId.message}</p>
          )}
        </div>
      )}

      {/* Leave Type */}
      <div className="space-y-1">
        <label htmlFor="leaveType" className="text-xs font-semibold text-slate-500">Leave Category</label>
        <select
          id="leaveType"
          {...register('leaveType')}
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
        >
          <option value="Sick">Sick Leave</option>
          <option value="Casual">Casual Leave</option>
          <option value="Medical">Medical Leave</option>
          <option value="Other">Other Reason</option>
        </select>
        {errors.leaveType && (
          <p className="text-xs font-semibold text-rose-500">{errors.leaveType.message}</p>
        )}
      </div>

      {/* Date Range */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label htmlFor="startDate" className="text-xs font-semibold text-slate-500">From Date</label>
          <Input
            id="startDate"
            type="date"
            {...register('startDate')}
            className="text-xs"
          />
          {errors.startDate && (
            <p className="text-xs font-semibold text-rose-500">{errors.startDate.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="endDate" className="text-xs font-semibold text-slate-500">To Date</label>
          <Input
            id="endDate"
            type="date"
            min={watchStartDate}
            {...register('endDate')}
            className="text-xs"
          />
          {errors.endDate && (
            <p className="text-xs font-semibold text-rose-500">{errors.endDate.message}</p>
          )}
        </div>
      </div>

      {/* Reason */}
      <div className="space-y-1">
        <label htmlFor="reason" className="text-xs font-semibold text-slate-500">Detailed Explanation</label>
        <textarea
          id="reason"
          rows={3}
          placeholder="Please describe the detailed reason for this leave..."
          {...register('reason')}
          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all text-slate-900 placeholder:text-slate-400 text-xs leading-relaxed dark:bg-slate-950 dark:border-slate-800 dark:text-slate-200"
        />
        {errors.reason && (
          <p className="text-xs font-semibold text-rose-500">{errors.reason.message}</p>
        )}
      </div>

      {/* Emergency Contact */}
      <div className="space-y-1">
        <label htmlFor="emergencyContact" className="text-xs font-semibold text-slate-500">Emergency Contact Number</label>
        <Input
          id="emergencyContact"
          placeholder="e.g. +1 (555) 000-0000"
          {...register('emergencyContact')}
          className="text-xs"
        />
        {errors.emergencyContact && (
          <p className="text-xs font-semibold text-rose-500">{errors.emergencyContact.message}</p>
        )}
      </div>

      {/* Supporting Document (mock upload) */}
      <div className="space-y-1.5">
        <label htmlFor="supportingDocument" className="text-xs font-semibold text-slate-500">Supporting Attachment (Optional)</label>
        <div className="flex items-center justify-center w-full">
          <label className="flex flex-col items-center justify-center w-full h-24 border border-dashed border-slate-300 rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-950 transition-all">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <p className="mb-1 text-2xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-blue-600">Click to upload</span> or drag and drop
              </p>
              <p className="text-3xs text-slate-400">PDF, PNG, JPG up to 5MB</p>
            </div>
            <input
              id="supportingDocument"
              type="file"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  setValue('supportingDocument', e.target.files[0]);
                  toast.info(`Mock attached: ${e.target.files[0].name}`);
                }
              }}
            />
          </label>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-2 flex justify-end gap-2">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white hover:bg-blue-700 font-bold transition-all shadow-md h-9 text-xs"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Leave Request'}
        </Button>
      </div>
    </form>
  );
};

export default LeaveRequestForm;
