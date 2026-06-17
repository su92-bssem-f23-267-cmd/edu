import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { ShieldAlert, Laptop, Smartphone, AlertCircle, Eye, Key, LogOut } from 'lucide-react';
import { toast } from 'sonner';

const securitySchema = zod.object({
  currentPassword: zod.string().min(6, { message: 'Password must be at least 6 characters.' }),
  newPassword: zod.string().min(6, { message: 'New password must be at least 6 characters.' }),
  confirmPassword: zod.string().min(6, { message: 'Confirmation must match new password.' }),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type SecurityFormValues = zod.infer<typeof securitySchema>;

export const SecurityCard: React.FC = () => {
  const [tfaEnabled, setTfaEnabled] = useState(false);
  const [devices, setDevices] = useState([
    { id: 'dev_1', type: 'Desktop', name: 'Windows 11 • Chrome Browser', location: 'New York, USA', active: true, lastSeen: 'Active Now' },
    { id: 'dev_2', type: 'Mobile', name: 'Apple iPhone 14 • Safari App', location: 'Boston, USA', active: false, lastSeen: '2 hours ago' },
  ]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SecurityFormValues>({
    resolver: zodResolver(securitySchema) as any,
  });

  const onSubmit = async (data: SecurityFormValues) => {
    // Simulate API request delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    toast.success('Your security password has been updated successfully.');
    reset();
  };

  const handleLogoutAll = () => {
    setDevices(devices.filter(d => d.active)); // Keep only current active session
    toast.success('Successfully terminated all other active device sessions.');
  };

  return (
    <div className="space-y-6">
      {/* Password Change form */}
      <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 md:p-8 space-y-5">
        <div>
          <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Key size={16} className="text-blue-500" />
            Update Password
          </h3>
          <p className="text-3xs text-slate-400 dark:text-slate-500 mt-0.5">Change login credentials for your EduPulse account.</p>
        </div>

        <hr className="border-slate-100 dark:border-slate-800/80" />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Current Password</label>
            <Input
              type="password"
              placeholder="••••••••"
              className="text-xs h-10 border-slate-200 dark:border-slate-800 font-semibold"
              {...register('currentPassword')}
            />
            {errors.currentPassword && <p className="text-[10px] text-red-500 font-semibold">{errors.currentPassword.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">New Password</label>
              <Input
                type="password"
                placeholder="••••••••"
                className="text-xs h-10 border-slate-200 dark:border-slate-800 font-semibold"
                {...register('newPassword')}
              />
              {errors.newPassword && <p className="text-[10px] text-red-500 font-semibold">{errors.newPassword.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Confirm Password</label>
              <Input
                type="password"
                placeholder="••••••••"
                className="text-xs h-10 border-slate-200 dark:border-slate-800 font-semibold"
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && <p className="text-[10px] text-red-500 font-semibold">{errors.confirmPassword.message}</p>}
            </div>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              isLoading={isSubmitting}
              className="bg-primary-blue hover:bg-blue-700 text-white font-semibold text-xs h-9 px-5 shadow-sm rounded-xl cursor-pointer"
            >
              Update Password
            </Button>
          </div>
        </form>
      </div>

      {/* Two Factor authentication card */}
      <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 max-w-md">
          <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <ShieldAlert size={16} className="text-amber-500 shrink-0" />
            Two-Factor Authentication (2FA)
          </h3>
          <p className="text-3xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Secure your student/teacher portal access using external OTP authenticator apps (Google Authenticator, Authy).
          </p>
        </div>

        <button
          onClick={() => {
            setTfaEnabled(!tfaEnabled);
            toast.success(tfaEnabled ? 'Two-Factor Authentication disabled.' : 'Two-Factor Authentication enabled.');
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border shrink-0 cursor-pointer ${
            tfaEnabled
              ? 'bg-red-50/50 border-red-200 text-red-600 dark:bg-red-950/20 dark:border-red-900/30'
              : 'bg-emerald-50/50 border-emerald-200 text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-900/30'
          }`}
        >
          {tfaEnabled ? 'Disable 2FA' : 'Enable 2FA'}
        </button>
      </div>

      {/* Session manager */}
      <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 md:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Laptop size={16} className="text-purple-500 shrink-0" />
              Active Browser Sessions
            </h3>
            <p className="text-3xs text-slate-400 dark:text-slate-500 mt-0.5">Control logged-in browsers on computers and phones.</p>
          </div>
          {devices.length > 1 && (
            <Button
              onClick={handleLogoutAll}
              variant="outline"
              className="text-red-500 border-red-200 hover:bg-red-50/50 text-2xs h-8 gap-1.5 px-3.5 dark:border-red-900/30 dark:hover:bg-red-950/20 cursor-pointer"
            >
              <LogOut size={12} />
              Terminate Other Sessions
            </Button>
          )}
        </div>

        <hr className="border-slate-100 dark:border-slate-800/80" />

        <div className="space-y-3">
          {devices.map((dev) => (
            <div
              key={dev.id}
              className="p-3 border border-slate-100 dark:border-slate-800/80 rounded-2xl bg-slate-50/25 dark:bg-slate-950/25 flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 flex items-center justify-center shadow-2xs shrink-0 text-slate-400">
                  {dev.type === 'Desktop' ? <Laptop size={16} /> : <Smartphone size={16} />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-800 dark:text-slate-200">{dev.name}</h4>
                    {dev.active && (
                      <span className="text-[8px] font-black uppercase text-emerald-600 dark:text-emerald-450 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100/30 px-1.5 py-0.5 rounded-md leading-none">
                        Current
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-450 mt-1">{dev.location} • {dev.lastSeen}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SecurityCard;
