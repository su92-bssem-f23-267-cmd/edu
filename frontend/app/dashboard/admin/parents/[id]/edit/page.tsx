'use client';

import React, { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DashboardHeader } from '@/components/dashboard/dashboard-card';
import { InputField } from '@/components/ui/input';
import { PrimaryButton, SecondaryButton } from '@/components/ui/button';
import { FormSection } from '@/components/forms/form-layout';
import { useParentStore } from '@/store/parentStore';
import { useStudentStore } from '@/store/studentStore';
import { useClassStore } from '@/store/classStore';
import { ArrowLeft, CheckCircle, Search, X } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import Link from 'next/link';

// Validation Schema using Zod
const parentValidationSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  phoneNumber: z.string().min(6, 'Phone number must be at least 6 digits'),
  occupation: z.string().min(2, 'Occupation details are required'),
  address: z.string().min(5, 'Home address must be at least 5 characters'),
  childrenIds: z.array(z.string()).min(1, 'Please link at least one child student profile'),
});

type ParentFormValues = z.infer<typeof parentValidationSchema>;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EditParent({ params }: PageProps) {
  const router = useRouter();
  const { id } = use(params);

  const { getParentById, updateParent } = useParentStore();
  const { students } = useStudentStore();
  const { classes } = useClassStore();

  const parent = getParentById(id);

  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.rollNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<ParentFormValues>({
    resolver: zodResolver(parentValidationSchema),
    defaultValues: {
      name: parent?.name || '',
      email: parent?.email || '',
      phoneNumber: parent?.phoneNumber || '',
      occupation: parent?.occupation || '',
      address: parent?.address || '',
      childrenIds: parent?.childrenIds || [],
    }
  });

  const selectedChildren = watch('childrenIds') || [];

  useEffect(() => {
    if (parent) {
      reset({
        name: parent.name,
        email: parent.email,
        phoneNumber: parent.phoneNumber,
        occupation: parent.occupation,
        address: parent.address,
        childrenIds: parent.childrenIds,
      });
    }
  }, [parent, reset]);

  if (!parent) {
    return (
      <div className="text-center py-12">
        <h2 className="text-lg font-black text-slate-800">Profile Not Found</h2>
        <p className="text-xs text-slate-400 mt-2">The requested parent profile does not match any registered records.</p>
        <Link href="/dashboard/admin/parents" className="text-primary-blue hover:underline text-xs font-bold mt-4 inline-block">
          Return to Parent Directory
        </Link>
      </div>
    );
  }

  const handleChildToggle = (studentId: string) => {
    const updated = selectedChildren.includes(studentId)
      ? selectedChildren.filter((id) => id !== studentId)
      : [...selectedChildren, studentId];
    setValue('childrenIds', updated, { shouldValidate: true });
  };

  const onSubmit = async (values: ParentFormValues) => {
    setIsLoading(true);
    // Simulate delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    updateParent(parent.id, {
      name: values.name,
      childrenIds: values.childrenIds,
      phoneNumber: values.phoneNumber,
      email: values.email,
      occupation: values.occupation,
      address: values.address,
    });

    setIsLoading(false);
    setSuccess(true);
    setTimeout(() => {
      router.push(`/dashboard/admin/parents/${parent.id}`);
    }, 1200);
  };

  if (success) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 bg-white border border-slate-200 rounded-3xl max-w-lg mx-auto shadow-sm my-12">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6 shadow-inner animate-bounce">
          <CheckCircle size={36} />
        </div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Guardian Profile Updated</h2>
        <p className="text-slate-500 font-semibold text-xs mt-2 leading-relaxed max-w-sm">
          The parent profile has been updated and linked children saved. Returning to parent profile page.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Link 
          href={`/dashboard/admin/parents/${parent.id}`}
          className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors rounded-xl focus:outline-none"
        >
          <ArrowLeft size={16} />
        </Link>
        <DashboardHeader
          title={`Edit Guardian: ${parent.name}`}
          description="Update parent contact details, primary home address, occupation title, and adjust linked student profiles."
        />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Section 1: Contact details */}
        <FormSection title="Guardian Personal Information" description="Full name, email, occupation, and home address">
          <InputField
            label="Full Name"
            placeholder="Mr. Robert Watson"
            error={errors.name?.message}
            {...register('name')}
          />

          <InputField
            label="Email Address"
            placeholder="robert.parent@gmail.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <InputField
            label="Phone Number"
            placeholder="+1 (555) 018-9922"
            error={errors.phoneNumber?.message}
            {...register('phoneNumber')}
          />

          <InputField
            label="Occupation"
            placeholder="Senior Research Fellow"
            error={errors.occupation?.message}
            {...register('occupation')}
          />

          <div className="sm:col-span-2">
            <InputField
              label="Home Address"
              placeholder="45 Oakwood St, Hillsboro, OR"
              error={errors.address?.message}
              {...register('address')}
            />
          </div>
        </FormSection>

        {/* Section 2: Child Selection Search & Cards */}
        <div className="bg-white p-6 border border-slate-200/80 rounded-3xl shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-black text-slate-900 tracking-tight uppercase leading-none">
                Children Assignment
              </h3>
              <p className="text-[10px] text-slate-450 font-semibold mt-1">
                Query and link one or more children registered in the system
              </p>
            </div>
            
            {/* Search Box */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search students by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 border border-slate-200 bg-white rounded-xl text-2xs outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all text-slate-800 placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Filtered checkbox selector list */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 pt-1 max-h-[160px] overflow-y-auto pr-1">
            {filteredStudents.map((student) => {
              const isChecked = selectedChildren.includes(student.id);
              return (
                <div
                  key={student.id}
                  onClick={() => handleChildToggle(student.id)}
                  className={twMerge(
                    "p-2.5 rounded-2xl border transition-all cursor-pointer select-none flex items-center gap-2.5 bg-slate-50 border-slate-100 text-xs",
                    isChecked && "bg-blue-50/20 border-primary-blue ring-2 ring-primary-blue/5"
                  )}
                >
                  <div className={twMerge(
                    "w-3.5 h-3.5 rounded-md border flex items-center justify-center shrink-0 transition-colors",
                    isChecked ? "bg-primary-blue border-primary-blue" : "border-slate-300 bg-white"
                  )}>
                    {isChecked && <div className="w-1.5 h-1.5 bg-white rounded-sm" />}
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-slate-800 truncate block">
                      {student.name}
                    </span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">
                      Roll: {student.rollNumber}
                    </span>
                  </div>
                </div>
              );
            })}
            {filteredStudents.length === 0 && (
              <p className="text-[10px] text-slate-400 italic col-span-3 py-4 text-center">No students match your query.</p>
            )}
          </div>
          {errors.childrenIds && (
            <span className="text-xs text-red-500 font-semibold block pt-2">
              {errors.childrenIds.message}
            </span>
          )}

          {/* Selected Children Card panels */}
          {selectedChildren.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-slate-100 mt-4 animate-fade-in">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                Linked Children ({selectedChildren.length})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {selectedChildren.map((childId) => {
                  const student = students.find((s) => s.id === childId);
                  if (!student) return null;
                  const childClass = classes.find(c => c.id === student.classId);

                  return (
                    <div key={student.id} className="p-3 bg-slate-50/50 border border-slate-200/60 rounded-2xl flex items-center justify-between gap-3 text-xs font-semibold">
                      <div className="flex items-center gap-3">
                        {student.profilePicture ? (
                          <img src={student.profilePicture} alt={student.name} className="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-200" />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-blue-50 text-primary-blue flex items-center justify-center font-black text-2xs shrink-0 border border-blue-100">
                            {student.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                          </div>
                        )}
                        <div className="min-w-0">
                          <span className="font-extrabold text-slate-800 truncate block">{student.name}</span>
                          <span className="text-[9px] text-slate-450 block mt-0.5">
                            Class {childClass ? `${childClass.name} (${childClass.section})` : 'Unassigned'} • Roll: {student.rollNumber}
                          </span>
                          <span className="text-[9px] text-slate-400 block mt-0.5 font-medium">
                            Gender: {student.gender}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleChildToggle(student.id)}
                        className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-650 rounded-lg transition-colors cursor-pointer"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Action button bar */}
        <div className="flex items-center gap-4 justify-end">
          <SecondaryButton
            type="button"
            className="w-auto px-6"
            onClick={() => router.push(`/dashboard/admin/parents/${parent.id}`)}
            disabled={isLoading}
          >
            Cancel
          </SecondaryButton>
          <PrimaryButton
            type="submit"
            className="w-auto px-8"
            isLoading={isLoading}
          >
            Update Profile
          </PrimaryButton>
        </div>

      </form>
    </div>
  );
}
