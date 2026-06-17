'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { GraduationCap, ShieldAlert, KeyRound, Check } from 'lucide-react';
import { PasswordInput } from '../../components/ui/input';
import { PrimaryButton } from '../../components/ui/button';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/auth.service';
import { ROUTE_PATHS } from '../../constants';
import { toast } from 'sonner';

// Validation Schema using Zod
const changePasswordSchema = zod
  .object({
    oldPassword: zod
      .string()
      .min(1, { message: 'Current password is required.' }),
    newPassword: zod
      .string()
      .min(8, { message: 'New password must be at least 8 characters long.' })
      .regex(/[a-zA-Z]/, { message: 'New password must contain at least one letter.' })
      .regex(/[0-9]/, { message: 'New password must contain at least one number.' }),
    confirmPassword: zod
      .string()
      .min(1, { message: 'Please confirm your new password.' }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })
  .refine((data) => data.oldPassword !== data.newPassword, {
    message: 'New password must be different from current password.',
    path: ['newPassword'],
  });

type ChangePasswordFormValues = zod.infer<typeof changePasswordSchema>;

export default function ChangePasswordPage() {
  const router = useRouter();
  const { isAuthenticated, user, updateUser, logout } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      if (!isAuthenticated) {
        router.push(ROUTE_PATHS.LOGIN);
      } else if (user && !user.isFirstLogin) {
        const dashboardPath = ROUTE_PATHS.DASHBOARD[user.role] || ROUTE_PATHS.HOME;
        router.push(dashboardPath);
      }
    }
  }, [mounted, isAuthenticated, user, router]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const newPasswordValue = watch('newPassword', '');

  const onSubmit = async (data: ChangePasswordFormValues) => {
    setIsLoading(true);
    setError(null);
    try {
      await authService.changePassword(data.oldPassword, data.newPassword);
      
      // Update store state for isFirstLogin
      updateUser({ isFirstLogin: false });
      
      toast.success('Password updated successfully! Welcome to your dashboard.');

      // Delay redirect slightly to show toast
      setTimeout(() => {
        if (user) {
          const dashboardPath = ROUTE_PATHS.DASHBOARD[user.role] || ROUTE_PATHS.HOME;
          router.push(dashboardPath);
        }
      }, 800);
    } catch (err: any) {
      setError(err?.message || 'Failed to change password. Please check your current password.');
    } finally {
      setIsLoading(false);
    }
  };

  // Password criteria checklist helper
  const criteria = [
    { label: 'At least 8 characters', met: newPasswordValue.length >= 8 },
    { label: 'Contains a letter', met: /[a-zA-Z]/.test(newPasswordValue) },
    { label: 'Contains a number', met: /[0-9]/.test(newPasswordValue) },
  ];

  if (!mounted || !isAuthenticated || (user && !user.isFirstLogin)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-12 relative">
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-300/10 rounded-full blur-3xl -z-10 animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-sky-200/10 rounded-full blur-3xl -z-10 animate-float-reverse" />

      <div className="w-full max-w-md space-y-8">
        {/* Logo & Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2">
            <div className="w-12 h-12 rounded-2xl bg-primary-blue text-white flex items-center justify-center shadow-lg shadow-blue-500/30">
              <GraduationCap size={28} />
            </div>
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Set Secure Password</h2>
          <p className="text-sm font-semibold text-slate-450 leading-relaxed px-4">
            This is your first login. To protect your account, please set a new personalized password before accessing the dashboard.
          </p>
        </div>

        {/* Change Password Card */}
        <div className="glass-panel bg-white p-8 rounded-3xl border border-white shadow-xl space-y-6">
          {error && (
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-red-50 border border-red-150 text-red-700 text-xs font-semibold">
              <ShieldAlert size={18} className="shrink-0 text-red-550" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <PasswordInput
              label="Current Password"
              placeholder="Enter default password (e.g. 12345678)"
              error={errors.oldPassword?.message}
              {...register('oldPassword')}
            />

            <PasswordInput
              label="New Password"
              placeholder="••••••••"
              error={errors.newPassword?.message}
              {...register('newPassword')}
            />

            {/* Password strength/checklist visual */}
            {newPasswordValue && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password Requirements</p>
                <div className="grid grid-cols-1 gap-1 text-[11px] font-semibold text-slate-650">
                  {criteria.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                        item.met ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-400'
                      }`}>
                        <Check size={10} strokeWidth={3} />
                      </div>
                      <span className={item.met ? 'text-emerald-600' : 'text-slate-500'}>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <PasswordInput
              label="Confirm New Password"
              placeholder="••••••••"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />

            <PrimaryButton type="submit" isLoading={isLoading}>
              Save and Continue to Dashboard
            </PrimaryButton>
          </form>

          <div className="border-t border-slate-100 pt-4 text-center">
            <button
              onClick={() => logout()}
              className="text-xs font-bold text-slate-500 hover:text-red-500 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              Cancel & Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
