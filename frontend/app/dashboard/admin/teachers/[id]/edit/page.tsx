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

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EditTeacher({ params }: PageProps) {
  const router = useRouter();
  const { id } = use(params);

  const { getTeacherById, updateTeacher } = useTeacherStore();
  const teacher = getTeacherById(id);

  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [profilePicFile, setProfilePicFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TeacherFormValues>({
    resolver: zodResolver(teacherValidationSchema),
  });

  useEffect(() => {
    if (teacher) {
      reset({
        name: teacher.name,
        email: teacher.email,
        phone: teacher.phone,
        gender: teacher.gender,
        employeeId: teacher.employeeId,
        qualification: teacher.qualification,
        department: teacher.department,
        joiningDate: teacher.joiningDate,
        subjectsText: teacher.subjects.join(', '),
      });
    }
  }, [teacher, reset]);

  if (!teacher) {
    return (
      <div className="text-center py-12">
        <h2 className="text-lg font-black text-slate-800">Profile Not Found</h2>
        <p className="text-xs text-slate-400 mt-2">The requested faculty member does not match any registered records.</p>
        <Link href="/dashboard/admin/teachers" className="text-primary-blue hover:underline text-xs font-bold mt-4 inline-block">
          Return to Teacher Directory
        </Link>
      </div>
    );
  }

  const onSubmit = async (values: TeacherFormValues) => {
    setIsLoading(true);
    // Simulate delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Convert comma-separated subjects into a string array
    const subjectList = values.subjectsText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    updateTeacher(teacher.id, {
      name: values.name,
      employeeId: values.employeeId,
      department: values.department,
      subjects: subjectList,
      phone: values.phone,
      gender: values.gender,
      email: values.email,
      qualification: values.qualification,
      joiningDate: values.joiningDate,
      profilePicture: profilePicFile ? URL.createObjectURL(profilePicFile) : teacher.profilePicture,
    });

    setIsLoading(false);
    setSuccess(true);
    setTimeout(() => {
      router.push(`/dashboard/admin/teachers/${teacher.id}`);
    }, 1200);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Link 
          href={`/dashboard/admin/teachers/${teacher.id}`}
          className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors rounded-xl focus:outline-none"
        >
          <ArrowLeft size={16} />
        </Link>
        <DashboardHeader
          title={`Edit Teacher: ${teacher.name}`}
          description="Update staff departments, qualification profiles, contact phone numbers, and teach details."
        />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Profile picture upload box */}
        <div className="bg-white p-6 border border-slate-200/80 rounded-3xl shadow-sm flex flex-col items-center justify-center">
          <AvatarUpload
            value={teacher.profilePicture}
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
            onClick={() => router.push(`/dashboard/admin/teachers/${teacher.id}`)}
            disabled={isLoading}
          >
            Cancel
          </SecondaryButton>
          <PrimaryButton
            type="submit"
            className="w-auto px-8"
            isLoading={isLoading}
          >
            Update Staff
          </PrimaryButton>
        </div>

      </form>
    </div>
  );
}
