'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { User, Mail, Phone, Calendar, MapPin, Camera } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

const profileEditSchema = zod.object({
  name: zod.string().min(3, { message: 'Name must be at least 3 characters.' }),
  email: zod.string().email({ message: 'Please specify a valid email address.' }),
  phoneNumber: zod.string().min(10, { message: 'Phone number must be at least 10 digits.' }),
  gender: zod.enum(['Male', 'Female', 'Other', 'Not Specified']),
  dateOfBirth: zod.string().min(10, { message: 'Specify a valid birth date.' }),
  address: zod.string().min(5, { message: 'Address must contain at least 5 characters.' }),
  avatarUrl: zod.string().optional(),
});

type ProfileEditFormValues = zod.infer<typeof profileEditSchema>;

export default function ProfileEditPage() {
  const { user, updateUser } = useAuthStore();
  const router = useRouter();
  const [avatarName, setAvatarName] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center text-xs font-semibold">
        Please sign in to update profile details.
      </div>
    );
  }

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProfileEditFormValues>({
    resolver: zodResolver(profileEditSchema) as any,
    defaultValues: {
      name: user.name || '',
      email: user.email || '',
      phoneNumber: user.phoneNumber || '+1 (555) 019-2834',
      gender: (user.gender as any) || 'Not Specified',
      dateOfBirth: user.dateOfBirth || '1995-08-15',
      address: user.address || '456 Education Avenue, Science Wing',
      avatarUrl: user.avatarUrl || '',
    },
  });

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarName(file.name);
      // Simulate profile picture upload by reading as data URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setValue('avatarUrl', reader.result as string);
        toast.success('Mock profile picture selected.');
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: ProfileEditFormValues) => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    updateUser(data);
    toast.success('Profile details updated successfully!');
    router.push('/dashboard/profile');
  };

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-2xl mx-auto">
      {/* Title Header */}
      <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Edit Profile Details
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Modify contact details and upload profile photos.
        </p>
      </div>

      <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 md:p-8 space-y-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Avatar Edit Section */}
          <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-slate-50/40 dark:bg-slate-900/40 border border-slate-100/50 dark:border-slate-800">
            <div className="relative group shrink-0">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-slate-200 dark:border-slate-800"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-blue-50 dark:bg-blue-950/45 text-primary-blue dark:text-neon-blue flex items-center justify-center border border-slate-100 dark:border-slate-850">
                  <User size={32} />
                </div>
              )}
              <label className="absolute inset-0 bg-slate-950/40 hover:bg-slate-950/60 rounded-2xl flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <Camera size={18} />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
            </div>
            
            <div className="text-center sm:text-left leading-tight">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Change Profile Image</h4>
              <p className="text-[10px] text-slate-450 dark:text-slate-500 mt-1">Acceptable file formats: JPEG, PNG, WEBP. Max size: 2MB.</p>
              {avatarName && <p className="text-[10px] text-primary-blue font-bold mt-1">Pending: {avatarName}</p>}
            </div>
          </div>

          {/* Full Name */}
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Full Name</label>
            <Input
              required
              placeholder="Full Name"
              className="text-xs h-10 border-slate-200 dark:border-slate-800 font-semibold"
              {...register('name')}
            />
            {errors.name && <p className="text-[10px] text-red-500 font-semibold">{errors.name.message}</p>}
          </div>

          {/* Email and Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Email Address</label>
              <Input
                required
                type="email"
                placeholder="email@example.com"
                className="text-xs h-10 border-slate-200 dark:border-slate-800 font-semibold"
                {...register('email')}
              />
              {errors.email && <p className="text-[10px] text-red-500 font-semibold">{errors.email.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Phone Number</label>
              <Input
                required
                placeholder="+1 (555) 019-2834"
                className="text-xs h-10 border-slate-200 dark:border-slate-800 font-semibold"
                {...register('phoneNumber')}
              />
              {errors.phoneNumber && <p className="text-[10px] text-red-500 font-semibold">{errors.phoneNumber.message}</p>}
            </div>
          </div>

          {/* Gender and Birth date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Gender</label>
              <select
                className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200 cursor-pointer"
                {...register('gender')}
              >
                <option value="Not Specified">Not Specified</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Date of Birth</label>
              <Input
                type="date"
                className="text-xs h-10 border-slate-200 dark:border-slate-800 font-semibold"
                {...register('dateOfBirth')}
              />
              {errors.dateOfBirth && <p className="text-[10px] text-red-500 font-semibold">{errors.dateOfBirth.message}</p>}
            </div>
          </div>

          {/* Address */}
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Home Address</label>
            <textarea
              required
              rows={3}
              placeholder="Residential Street Address..."
              className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200 leading-normal"
              {...register('address')}
            />
            {errors.address && <p className="text-[10px] text-red-500 font-semibold">{errors.address.message}</p>}
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/dashboard/profile')}
              className="text-xs h-9 px-4 border-slate-200 hover:bg-slate-50 text-slate-650 dark:border-slate-800 dark:text-slate-350 dark:hover:bg-slate-900 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isSubmitting}
              className="text-xs h-9 px-5 bg-primary-blue hover:bg-blue-700 text-white font-semibold shadow-sm cursor-pointer"
            >
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
