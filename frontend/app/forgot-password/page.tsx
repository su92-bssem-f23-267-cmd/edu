'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { GraduationCap, ArrowLeft, ShieldCheck, ShieldAlert } from 'lucide-react';
import { PublicRoute } from '../../components/layout/route-guards';
import { InputField } from '../../components/ui/input';
import { PrimaryButton } from '../../components/ui/button';
import { authService } from '../../services/auth.service';
import { ROUTE_PATHS } from '../../constants';

const forgotPasswordSchema = zod.object({
  email: zod
    .string()
    .min(1, { message: 'Email address is required.' })
    .email({ message: 'Please enter a valid email address.' }),
});

type ForgotPasswordFormValues = zod.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: ForgotPasswordFormValues) => {
    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const response = await authService.forgotPassword(data.email);
      setSuccessMsg(response.message);
      
      // Auto-navigate to OTP verification page, passing the email as query parameter
      setTimeout(() => {
        router.push(`${ROUTE_PATHS.VERIFY_OTP}?email=${encodeURIComponent(data.email)}`);
      }, 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PublicRoute>
      <div className="min-h-[75vh] flex items-center justify-center px-6 py-12">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-300/10 rounded-full blur-3xl -z-10 animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-sky-200/10 rounded-full blur-3xl -z-10 animate-float-reverse" />

        <div className="w-full max-w-md space-y-8">
          {/* Header */}
          <div className="text-center space-y-3">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="w-12 h-12 rounded-2xl bg-primary-blue text-white flex items-center justify-center shadow-lg shadow-blue-500/30">
                <GraduationCap size={28} />
              </div>
            </Link>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Recover Password</h2>
            <p className="text-sm font-semibold text-slate-450">
              Enter your email to receive a password reset verification code.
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
                <span>{successMsg} Redirecting to OTP verification...</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <InputField
                label="Email Address"
                placeholder="you@institute.com"
                error={errors.email?.message}
                disabled={isLoading || !!successMsg}
                {...register('email')}
              />

              <PrimaryButton type="submit" isLoading={isLoading} disabled={!!successMsg}>
                Send Verification Code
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
      </div>
    </PublicRoute>
  );
}
