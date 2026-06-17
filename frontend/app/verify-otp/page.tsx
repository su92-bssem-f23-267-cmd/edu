'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { GraduationCap, ArrowLeft, ShieldCheck, ShieldAlert } from 'lucide-react';
import { PublicRoute } from '../../components/layout/route-guards';
import { InputField } from '../../components/ui/input';
import { PrimaryButton } from '../../components/ui/button';
import { authService } from '../../services/auth.service';
import { ROUTE_PATHS } from '../../constants';

// Zod Schema
const otpSchema = zod.object({
  email: zod.string().email({ message: 'Valid email is required.' }),
  code: zod
    .string()
    .length(6, { message: 'Verification code must be exactly 6 characters.' })
    .regex(/^\d+$/, { message: 'Verification code must only contain numbers.' }),
});

type OtpFormValues = zod.infer<typeof otpSchema>;

function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const emailParam = searchParams.get('email') || '';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      email: emailParam,
      code: '',
    },
  });

  // Hydrate email from search query params
  useEffect(() => {
    if (emailParam) {
      setValue('email', emailParam);
    }
  }, [emailParam, setValue]);

  const onSubmit = async (data: OtpFormValues) => {
    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      // Mock code check
      const response = await authService.verifyOTP(data.email, data.code);
      setSuccessMsg('OTP verified successfully!');
      
      // Navigate to reset password page, passing verification token and email
      setTimeout(() => {
        router.push(
          `${ROUTE_PATHS.RESET_PASSWORD}?email=${encodeURIComponent(
            data.email
          )}&token=${encodeURIComponent(response.token)}`
        );
      }, 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Verification failed. Please check the code.');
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
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Verify Code</h2>
        <p className="text-sm font-semibold text-slate-450">
          Enter the 6-digit OTP code sent to your email inbox.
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
            <span>{successMsg} Redirecting to set your password...</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <InputField
            label="Email Address"
            readOnly={!!emailParam}
            className={emailParam ? 'bg-slate-50 border-slate-100 text-slate-500 select-none' : ''}
            error={errors.email?.message}
            {...register('email')}
          />

          <InputField
            label="6-Digit OTP Code"
            maxLength={6}
            placeholder="123456"
            helperText="Enter 123456 to pass mock verification"
            error={errors.code?.message}
            disabled={isLoading || !!successMsg}
            {...register('code')}
          />

          <PrimaryButton type="submit" isLoading={isLoading} disabled={!!successMsg}>
            Verify Code
          </PrimaryButton>
        </form>

        <div className="border-t border-slate-100 pt-4 text-center flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (emailParam) {
                authService.forgotPassword(emailParam);
                alert(`OTP code resent to ${emailParam}.`);
              }
            }}
            className="text-xs font-bold text-primary-blue hover:underline cursor-pointer"
          >
            Resend Verification Code
          </button>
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

export default function VerifyOtpPage() {
  return (
    <PublicRoute>
      <div className="min-h-[75vh] flex items-center justify-center px-6 py-12">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-300/10 rounded-full blur-3xl -z-10 animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-sky-200/10 rounded-full blur-3xl -z-10 animate-float-reverse" />
        
        <Suspense fallback={
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        }>
          <VerifyOtpContent />
        </Suspense>
      </div>
    </PublicRoute>
  );
}
