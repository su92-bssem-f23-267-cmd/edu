'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { GraduationCap, ShieldAlert, Sparkles, HelpCircle } from 'lucide-react';
import { PublicRoute } from '../../components/layout/route-guards';
import { InputField, PasswordInput } from '../../components/ui/input';
import { PrimaryButton } from '../../components/ui/button';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/auth.service';
import { ROUTE_PATHS } from '../../constants';

// Validation Schema using Zod
const loginSchema = zod.object({
  email: zod
    .string()
    .min(1, { message: 'Email address is required.' })
    .email({ message: 'Please enter a valid email address.' }),
  password: zod
    .string()
    .min(8, { message: 'Password must be at least 8 characters long.' }),
  rememberMe: zod.boolean().optional(),
});

type LoginFormValues = zod.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login: storeLogin, setError, error, isLoading, setLoading } = useAuthStore();
  const [showDemoAccounts, setShowDemoAccounts] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);
    setError(null);
    try {
      // Call mock login
      const response = await authService.login(data.email, data.password);
      
      // Store in Zustand
      storeLogin(response.user, response.token, response.refreshToken);
      
      // Save rememberMe flag or email to localStorage
      if (data.rememberMe) {
        localStorage.setItem('remembered_email', data.email);
      } else {
        localStorage.removeItem('remembered_email');
      }

      // Redirect to change password page if first login, else role-specific dashboard
      if (response.user.isFirstLogin) {
        router.push(ROUTE_PATHS.CHANGE_PASSWORD);
      } else {
        const dashboardPath = ROUTE_PATHS.DASHBOARD[response.user.role] || ROUTE_PATHS.HOME;
        router.push(dashboardPath);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const loadDemoAccount = (email: string, password: string) => {
    setValue('email', email);
    setValue('password', password);
    setShowDemoAccounts(false);
  };

  return (
    <PublicRoute>
      <div className="min-h-[75vh] flex items-center justify-center px-6 py-12">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-300/10 rounded-full blur-3xl -z-10 animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-sky-200/10 rounded-full blur-3xl -z-10 animate-float-reverse" />

        <div className="w-full max-w-md space-y-8">
          {/* Logo & Header */}
          <div className="text-center space-y-3">
            <Link href="/" className="inline-flex items-center gap-2 group">
              <div className="w-12 h-12 rounded-2xl bg-primary-blue text-white flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform">
                <GraduationCap size={28} />
              </div>
            </Link>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Welcome Back</h2>
            <p className="text-sm font-semibold text-slate-450">
              Sign in to manage your tuition and institute records.
            </p>
          </div>

          {/* Login Card */}
          <div className="glass-panel bg-white p-8 rounded-3xl border border-white shadow-xl space-y-6">
            {error && (
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-red-50 border border-red-150 text-red-700 text-xs font-semibold">
                <ShieldAlert size={18} className="shrink-0 text-red-550" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <InputField
                label="Email Address"
                placeholder="you@institute.com"
                error={errors.email?.message}
                {...register('email')}
              />

              <div className="space-y-1">
                <PasswordInput
                  label="Password"
                  placeholder="••••••••"
                  error={errors.password?.message}
                  {...register('password')}
                />
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded text-primary-blue border-slate-300 focus:ring-primary-blue cursor-pointer"
                      {...register('rememberMe')}
                    />
                    <span className="text-xs font-semibold text-slate-650">Remember me</span>
                  </label>
                  <Link
                    href={ROUTE_PATHS.FORGOT_PASSWORD}
                    className="text-xs font-bold text-primary-blue hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>
              </div>

              <PrimaryButton type="submit" isLoading={isLoading}>
                Sign In
              </PrimaryButton>
            </form>

            {/* Quick Demo Credentials Toggle */}
            <div className="relative border-t border-slate-100 pt-4 text-center">
              <button
                type="button"
                onClick={() => setShowDemoAccounts(!showDemoAccounts)}
                className="text-xs font-bold text-primary-blue inline-flex items-center gap-1.5 hover:underline cursor-pointer"
              >
                <HelpCircle size={14} />
                Need quick demo credentials?
              </button>

              {showDemoAccounts && (
                <div className="absolute left-0 right-0 top-full mt-2 z-10 glass-panel bg-white/95 p-4 rounded-2xl border border-slate-200/80 shadow-2xl text-left space-y-2.5">
                  <div className="flex items-center gap-1 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">
                    <Sparkles size={10} className="text-amber-500 animate-pulse" />
                    Select a Role Demo
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 text-xs">
                    {[
                      { role: 'Admin', email: 'mlkrizwan213@gmail.com', password: 'Farooq100' },
                      { role: 'Teacher', email: 'sara@school.com', password: 'Teacher@123' },
                      { role: 'Student', email: 'billy@school.com', password: 'Student@123' },
                      { role: 'Parent', email: 'robert@school.com', password: 'Parent@123' },
                    ].map((demo) => (
                      <button
                        key={demo.email}
                        onClick={() => loadDemoAccount(demo.email, demo.password)}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-blue-700 transition-colors flex justify-between font-semibold text-slate-700"
                      >
                        <span>{demo.role}</span>
                        <span className="text-slate-400 font-medium text-[11px]">{demo.email}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PublicRoute>
  );
}
