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
import { AvatarUpload } from '@/components/forms/upload-zone';
import { useTeacherStore } from '@/store/teacherStore';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import Link from 'next/link';

// Validation Schema using Zod
const teacherValidationSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(6, 'Phone number must be at least 6 digits'),
  gender: z.string().min(1, 'Please select a gender'),
  employeeId: z.string().min(2, 'Employee ID is required'),
  qualification: z.string().min(2, 'Qualification details are required'),
  department: z.string().min(1, 'Please select a department'),
  joiningDate: z.string().min(1, 'Joining date is required'),
  subjectsText: z.string().min(2, 'Subjects list is required (comma separated)'),
});

type TeacherFormValues = z.infer<typeof teacherValidationSchema>;

export default function CreateTeacher() {
  const router = useRouter();
  const { addTeacher } = useTeacherStore();

  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [profilePicFile, setProfilePicFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TeacherFormValues>({
    resolver: zodResolver(teacherValidationSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      gender: '',
      employeeId: '',
      qualification: '',
      department: '',
      joiningDate: new Date().toISOString().split('T')[0],
      subjectsText: '',
    },
  });

  const onSubmit = async (values: TeacherFormValues) => {
    setIsLoading(true);
    // Simulate delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Convert comma-separated subjects into a string array
    const subjectList = values.subjectsText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    try {
      await addTeacher({
        name: values.name,
        employeeId: values.employeeId,
        department: values.department,
        subjects: subjectList,
        phone: values.phone,
        status: 'Active',
        gender: values.gender,
        email: values.email,
        qualification: values.qualification,
        joiningDate: values.joiningDate,
        profilePicture: profilePicFile ? URL.createObjectURL(profilePicFile) : undefined,
      });

      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard/admin/teachers');
      }, 1200);
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to add teacher');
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
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Faculty Added Successfully</h2>
        <p className="text-slate-500 font-semibold text-xs mt-2 leading-relaxed max-w-sm">
          The teacher profile is successfully created in the records system. Returning to the directory.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Link 
          href="/dashboard/admin/teachers"
          className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors rounded-xl focus:outline-none"
        >
          <ArrowLeft size={16} />
        </Link>
        <DashboardHeader
          title="Add Faculty Specialist"
          description="Register a new teacher profile in the academy records and associate academic tags."
        />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Profile picture upload box */}
        <div className="bg-white p-6 border border-slate-200/80 rounded-3xl shadow-sm flex flex-col items-center justify-center">
          <AvatarUpload
            onChange={(file) => setProfilePicFile(file)}
          />
        </div>

        {/* Section 1: Personal Details */}
        <FormSection title="Personal Information" description="Profile name and contact details">
          <InputField
            label="Full Name"
            placeholder="Prof. Richard Feynman"
            error={errors.name?.message}
            {...register('name')}
          />

          <InputField
            label="Email Address"
            placeholder="feynman@institute.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <InputField
            label="Phone Number"
            placeholder="+1 (555) 018-9933"
            error={errors.phone?.message}
            {...register('phone')}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Gender</label>
            <select
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:border-primary-blue focus:ring-4 focus:ring-blue-100 text-slate-900 transition-all font-semibold text-xs"
              {...register('gender')}
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            {errors.gender && <span className="text-xs text-red-500 font-semibold">{errors.gender.message}</span>}
          </div>
        </FormSection>

        {/* Section 2: Professional details */}
        <FormSection title="Professional Information" description="Departments, certificates, and subjects">
          <InputField
            label="Employee ID"
            placeholder="EMP-XXX"
            error={errors.employeeId?.message}
            {...register('employeeId')}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Department</label>
            <select
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:border-primary-blue focus:ring-4 focus:ring-blue-100 text-slate-900 transition-all font-semibold text-xs"
              {...register('department')}
            >
              <option value="">Select Department</option>
              <option value="Science">Science</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Languages">Languages</option>
              <option value="Humanities">Humanities</option>
            </select>
            {errors.department && <span className="text-xs text-red-500 font-semibold">{errors.department.message}</span>}
          </div>

          <InputField
            label="Qualifications Summary"
            placeholder="PhD in Quantum Mechanics, MSc Physics"
            error={errors.qualification?.message}
            {...register('qualification')}
          />

          <InputField
            label="Assigned Classes / Subjects"
            placeholder="Grade 12 Physics, Thermodynamics (Comma separated list)"
            error={errors.subjectsText?.message}
            helperText="Separate multiple listings with commas"
            {...register('subjectsText')}
          />

          <InputField
            label="Joining Date"
            type="date"
            error={errors.joiningDate?.message}
            {...register('joiningDate')}
          />
        </FormSection>

        {/* Form controls */}
        <div className="flex items-center gap-4 justify-end">
          <SecondaryButton
            type="button"
            className="w-auto px-6"
            onClick={() => router.push('/dashboard/admin/teachers')}
            disabled={isLoading}
          >
            Cancel
          </SecondaryButton>
          <PrimaryButton
            type="submit"
            className="w-auto px-8"
            isLoading={isLoading}
          >
            Create Staff
          </PrimaryButton>
        </div>

      </form>
    </div>
  );
}

