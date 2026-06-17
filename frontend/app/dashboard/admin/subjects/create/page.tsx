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
import { useSubjectStore } from '@/store/subjectStore';
import { useClassStore } from '@/store/classStore';
import { useTeacherStore } from '@/store/teacherStore';
import { ArrowLeft, CheckCircle, GraduationCap, Users } from 'lucide-react';
import Link from 'next/link';

// Validation Schema using Zod
const subjectValidationSchema = z.object({
  name: z.string().min(2, 'Subject name must be at least 2 characters (e.g. Advanced Chemistry)'),
  code: z.string().min(2, 'Subject code must be at least 2 characters (e.g. CHM-12)'),
  description: z.string().max(250, 'Description cannot exceed 250 characters').optional(),
  assignedClassIds: z.array(z.string()).min(1, 'Please select at least one class stream'),
  assignedTeacherIds: z.array(z.string()).min(1, 'Please select at least one teacher'),
});

type SubjectFormValues = z.infer<typeof subjectValidationSchema>;

export default function CreateSubject() {
  const router = useRouter();
  const { addSubject } = useSubjectStore();
  const { classes } = useClassStore();
  const { teachers } = useTeacherStore();

  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SubjectFormValues>({
    resolver: zodResolver(subjectValidationSchema),
    defaultValues: {
      name: '',
      code: '',
      description: '',
      assignedClassIds: [],
      assignedTeacherIds: [],
    },
  });

  const selectedClasses = watch('assignedClassIds') || [];
  const selectedTeachers = watch('assignedTeacherIds') || [];

  const toggleClass = (id: string) => {
    const updated = selectedClasses.includes(id)
      ? selectedClasses.filter(cid => cid !== id)
      : [...selectedClasses, id];
    setValue('assignedClassIds', updated, { shouldValidate: true });
  };

  const toggleTeacher = (id: string) => {
    const updated = selectedTeachers.includes(id)
      ? selectedTeachers.filter(tid => tid !== id)
      : [...selectedTeachers, id];
    setValue('assignedTeacherIds', updated, { shouldValidate: true });
  };

  const onSubmit = async (values: SubjectFormValues) => {
    setIsLoading(true);
    // Simulate delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    addSubject({
      name: values.name,
      code: values.code,
      description: values.description,
      assignedClassIds: values.assignedClassIds,
      assignedTeacherIds: values.assignedTeacherIds,
      status: 'Active',
    });

    setIsLoading(false);
    setSuccess(true);
    setTimeout(() => {
      router.push('/dashboard/admin/subjects');
    }, 1200);
  };

  if (success) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 bg-white border border-slate-200 rounded-3xl max-w-lg mx-auto shadow-sm my-12">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6 shadow-inner animate-bounce">
          <CheckCircle size={36} />
        </div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Subject Registered</h2>
        <p className="text-slate-500 font-semibold text-xs mt-2 leading-relaxed max-w-sm">
          The new curriculum subject has been created and mappings applied. Returning to subjects.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Link 
          href="/dashboard/admin/subjects"
          className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors rounded-xl focus:outline-none"
        >
          <ArrowLeft size={16} />
        </Link>
        <DashboardHeader
          title="Register New Subject"
          description="Create a curriculum subject code, set syllabus detail, and map cohort sections and staff."
        />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Core Metadata */}
        <FormSection title="Subject Details" description="Subject name, registration code, and optional syllabus overview.">
          <InputField
            label="Subject Name"
            placeholder="e.g. Advanced Calculus"
            error={errors.name?.message}
            {...register('name')}
          />

          <InputField
            label="Subject Code"
            placeholder="e.g. CALC-12"
            error={errors.code?.message}
            {...register('code')}
          />

          <div className="sm:col-span-2">
            <InputField
              label="Brief Description (Optional)"
              placeholder="Syllabus topics: derivatives, integration, vector fields, and real-world optimizations."
              error={errors.description?.message}
              {...register('description')}
            />
          </div>
        </FormSection>

        {/* Classes Assignment */}
        <div className="p-6 bg-white border border-slate-200 rounded-3xl space-y-4 shadow-sm">
          <div>
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <GraduationCap size={16} className="text-primary-blue" />
              Assign Classes
            </h3>
            <p className="text-slate-450 text-[11px] font-semibold mt-1">
              Select one or more streams that will enroll in this subject course.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {classes.map((c) => {
              const isSelected = selectedClasses.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleClass(c.id)}
                  className={`p-3 text-left border rounded-2xl cursor-pointer transition-all duration-200 ${
                    isSelected 
                      ? 'border-primary-blue bg-blue-50/50 shadow-md shadow-blue-500/5 ring-1 ring-primary-blue' 
                      : 'border-slate-200 hover:border-slate-350 bg-white'
                  }`}
                >
                  <span className="block text-xs font-black text-slate-800">{c.name}</span>
                  <span className="block text-[10px] text-slate-450 font-bold mt-0.5">Section {c.section}</span>
                </button>
              );
            })}
          </div>
          {errors.assignedClassIds && (
            <span className="text-xs text-red-500 font-semibold block">{errors.assignedClassIds.message}</span>
          )}
        </div>

        {/* Teachers Assignment */}
        <div className="p-6 bg-white border border-slate-200 rounded-3xl space-y-4 shadow-sm">
          <div>
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Users size={16} className="text-primary-blue" />
              Assign Specialist Teachers
            </h3>
            <p className="text-slate-450 text-[11px] font-semibold mt-1">
              Assign teachers qualified to lecture or coordinate this subject syllabus.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {teachers.map((t) => {
              const isSelected = selectedTeachers.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleTeacher(t.id)}
                  className={`p-3.5 text-left border rounded-2xl cursor-pointer transition-all duration-200 flex items-center justify-between ${
                    isSelected 
                      ? 'border-primary-blue bg-blue-50/50 shadow-md shadow-blue-500/5 ring-1 ring-primary-blue' 
                      : 'border-slate-200 hover:border-slate-350 bg-white'
                  }`}
                >
                  <div>
                    <span className="block text-xs font-black text-slate-800">{t.name}</span>
                    <span className="block text-[10px] text-slate-450 font-bold mt-0.5">{t.department} Department</span>
                  </div>
                  <span className="text-[9px] font-bold px-2 py-0.5 bg-slate-100 rounded text-slate-500 border border-slate-200/50">
                    ID: {t.employeeId}
                  </span>
                </button>
              );
            })}
          </div>
          {errors.assignedTeacherIds && (
            <span className="text-xs text-red-500 font-semibold block">{errors.assignedTeacherIds.message}</span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4 justify-end">
          <SecondaryButton
            type="button"
            className="w-auto px-6"
            onClick={() => router.push('/dashboard/admin/subjects')}
            disabled={isLoading}
          >
            Cancel
          </SecondaryButton>
          <PrimaryButton
            type="submit"
            className="w-auto px-8"
            isLoading={isLoading}
          >
            Create Subject
          </PrimaryButton>
        </div>

      </form>
    </div>
  );
}

