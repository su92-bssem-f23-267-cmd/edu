'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { GraduationCap, ShieldCheck, ShieldAlert, ArrowLeft } from 'lucide-react';
import { PublicRoute } from '../../components/layout/route-guards';
import { PasswordInput } from '../../components/ui/input';
import { PrimaryButton } from '../../components/ui/button';
import { authService } from '../../services/auth.service';
import { ROUTE_PATHS } from '../../constants';

// Zod Schema
const resetPasswordSchema = zod
  .object({
    password: zod
      .string()
      .min(6, { message: 'Password must be at least 6 characters long.' }),
    confirmPassword: zod
      .string()
      .min(6, { message: 'Confirmation password is required.' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match. Please re-enter.',
    path: ['confirmPassword'],
  });

type ResetPasswordFormValues = zod.infer<typeof resetPasswordSchema>;

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const email = searchParams.get('email') || '';
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    token ? null : 'Invalid or expired verification session token. Please start over.'
  );
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: ResetPasswordFormValues) => {
    if (!token) {
      setError('Cannot reset password without a valid verification token.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const response = await authService.resetPassword(data.password, token);
      setSuccessMsg(response.message);
      
      // Navigate to login page on success
      setTimeout(() => {
        router.push(ROUTE_PATHS.LOGIN);
      }, 2000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Reset password failed. Please request a new code.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="w-12 h-12 rounded-2xl bg-primary-blue text-white flex items-center justify-center shadow-lg shadow-blue-500/30">
            <GraduationCap size={28} />
          </div>
        </Link>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Set New Password</h2>
        <p className="text-sm font-semibold text-slate-450">
          Create a secure password containing at least 6 characters.
        </p>
      </div>

      {/* Card */}
      <div className="glass-panel bg-white p-8 rounded-3xl border border-white shadow-xl space-y-6">
        {error && (
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-red-50 border border-red-150 text-red-700 text-xs font-semibold">
            <ShieldAlert size={18} className="shrink-0 text-red-550" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-50 border border-emerald-150 text-emerald-750 text-xs font-semibold">
            <ShieldCheck size={18} className="shrink-0 text-emerald-600" />
            <span>{successMsg} Redirecting to login...</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="text-xs text-slate-400 font-semibold px-1">
            Account Email: <span className="text-slate-600 font-bold">{email || 'Unknown'}</span>
          </div>
          
          <PasswordInput
            label="New Password"
            placeholder="••••••••"
            error={errors.password?.message}
            disabled={isLoading || !token || !!successMsg}
            {...register('password')}
          />

          <PasswordInput
            label="Confirm New Password"
            placeholder="••••••••"
            error={errors.confirmPassword?.message}
            disabled={isLoading || !token || !!successMsg}
            {...register('confirmPassword')}
          />

          <PrimaryButton type="submit" isLoading={isLoading} disabled={!token || !!successMsg}>
            Reset Password
          </PrimaryButton>
        </form>

        <div className="border-t border-slate-100 pt-4 text-center">
          <Link
            href={ROUTE_PATHS.LOGIN}
            className="text-xs font-bold text-slate-500 hover:text-primary-blue inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft size={14} />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <PublicRoute>
      <div className="min-h-[75vh] flex items-center justify-center px-6 py-12">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-300/10 rounded-full blur-3xl -z-10 animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-sky-200/10 rounded-full blur-3xl -z-10 animate-float-reverse" />
        
        <Suspense fallback={
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        }>
          <ResetPasswordContent />
        </Suspense>
      </div>
    </PublicRoute>
  );
}
