'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DashboardHeader } from '@/components/dashboard/dashboard-card';
import { InputField } from '@/components/ui/input';
import { PrimaryButton, SecondaryButton } from '@/components/ui/button';
import { FormSection } from '@/components/forms/form-layout';
import { useClassStore } from '@/store/classStore';
import { useTeacherStore } from '@/store/teacherStore';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import Link from 'next/link';

// Validation Schema using Zod
const classValidationSchema = z.object({
  name: z.string().min(2, 'Class name must be at least 2 characters (e.g. Grade 11)'),
  section: z.string().min(1, 'Section name is required (e.g. A)'),
  capacity: z.coerce.number().min(1, 'Capacity must be at least 1 seat').max(100, 'Capacity limit is 100 seats'),
  classTeacherId: z.string().min(1, 'Please assign a class teacher'),
  description: z.string().max(200, 'Description cannot exceed 200 characters').optional(),
});

type ClassFormValues = z.infer<typeof classValidationSchema>;

export default function CreateClass() {
  const router = useRouter();
  const { addClass } = useClassStore();
  const { teachers } = useTeacherStore();

  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ClassFormValues>({
    resolver: zodResolver(classValidationSchema) as any,
    defaultValues: {
      name: '',
      section: '',
      capacity: 30,
      classTeacherId: '',
      description: '',
    },
  });

  const onSubmit = async (values: ClassFormValues) => {
    setIsLoading(true);
    // Simulate delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    try {
      await addClass({
        name: values.name,
        section: values.section,
        capacity: values.capacity,
        classTeacherId: values.classTeacherId,
        status: 'Active',
        description: values.description,
      });

      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard/admin/classes');
      }, 1200);
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to create class cohort');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 bg-white border border-slate-200 rounded-3xl max-w-lg mx-auto shadow-sm my-12">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6 shadow-inner animate-bounce">
          <CheckCircle size={36} />
        </div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Class Cohort Created</h2>
        <p className="text-slate-500 font-semibold text-xs mt-2 leading-relaxed max-w-sm">
          The new class stream is registered and teacher assigned. Returning to classes list.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Link 
          href="/dashboard/admin/classes"
          className="p-2 border border-slate-200 hover:bg-slate-55 text-slate-500 hover:text-slate-800 transition-colors rounded-xl focus:outline-none"
        >
          <ArrowLeft size={16} />
        </Link>
        <DashboardHeader
          title="Create Class Stream"
          description="Establish a new student cohort batch, set student limits, and allocate a head teacher."
        />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* General details section */}
        <FormSection title="Class Parameters" description="Class name, section headers, capacity limits, and descriptions">
          <InputField
            label="Class Name"
            placeholder="Grade 11"
            error={errors.name?.message}
            {...register('name')}
          />

          <InputField
            label="Section"
            placeholder="A"
            error={errors.section?.message}
            {...register('section')}
          />

          <InputField
            label="Class Seat Capacity"
            type="number"
            placeholder="30"
            error={errors.capacity?.message}
            {...register('capacity')}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Class Head Teacher</label>
            <select
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:border-primary-blue focus:ring-4 focus:ring-blue-100 text-slate-900 transition-all font-semibold text-xs"
              {...register('classTeacherId')}
            >
              <option value="">Assign Class Teacher</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.department}) — Emp ID: {t.employeeId}
                </option>
              ))}
            </select>
            {errors.classTeacherId && <span className="text-xs text-red-500 font-semibold">{errors.classTeacherId.message}</span>}
          </div>

          <div className="sm:col-span-2">
            <InputField
              label="Brief Description (Optional)"
              placeholder="e.g. Grade 11 advanced science stream focused on thermodynamics electives."
              error={errors.description?.message}
              {...register('description')}
            />
          </div>
        </FormSection>

        {/* Actions */}
        <div className="flex items-center gap-4 justify-end">
          <SecondaryButton
            type="button"
            className="w-auto px-6"
            onClick={() => router.push('/dashboard/admin/classes')}
            disabled={isLoading}
          >
            Cancel
          </SecondaryButton>
          <PrimaryButton
            type="submit"
            className="w-auto px-8"
            isLoading={isLoading}
          >
            Create Class
          </PrimaryButton>
        </div>

      </form>
    </div>
  );
}

