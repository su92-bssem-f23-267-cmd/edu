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
import { AvatarUpload, DocumentUploader } from '@/components/forms/upload-zone';
import { useStudentStore } from '@/store/studentStore';
import { useParentStore } from '@/store/parentStore';
import { useClassStore } from '@/store/classStore';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import Link from 'next/link';

// Validation Schema using Zod
const studentValidationSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  gender: z.string().min(1, 'Please select a gender'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  email: z.string().email('Invalid email address').or(z.literal('')),
  contactNumber: z.string().min(6, 'Phone number must be at least 6 digits'),
  address: z.string().min(5, 'Address is required'),
  rollNumber: z.string().min(2, 'Roll number is required'),
  classId: z.string().min(1, 'Please select a class'),
  section: z.string().min(1, 'Section is required'),
  parentId: z.string().min(1, 'Please select a guardian profile'),
  admissionDate: z.string().min(1, 'Admission date is required'),
});

type StudentFormValues = z.infer<typeof studentValidationSchema>;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EditStudent({ params }: PageProps) {
  const router = useRouter();
  const { id } = use(params);

  const { getStudentById, updateStudent } = useStudentStore();
  const { parents } = useParentStore();
  const { classes } = useClassStore();

  const student = getStudentById(id);

  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Upload States (Mock)
  const [profilePicFile, setProfilePicFile] = useState<File | null>(null);
  const [birthCertFiles, setBirthCertFiles] = useState<{ name: string; size: string; type: string }[]>([]);
  const [admissionDocFiles, setAdmissionDocFiles] = useState<{ name: string; size: string; type: string }[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentValidationSchema),
  });

  // Load existing student values
  useEffect(() => {
    if (student) {
      reset({
        name: student.name,
        gender: student.gender,
        dateOfBirth: student.dateOfBirth,
        email: student.email || '',
        contactNumber: student.contactNumber,
        address: student.address,
        rollNumber: student.rollNumber,
        classId: student.classId,
        section: student.section,
        parentId: student.parentId,
        admissionDate: student.admissionDate,
      });
      
      // Seed pre-loaded certificate list mock values
      setBirthCertFiles([{ name: 'Birth_Certificate_Emily_Watson.pdf', size: '1.2 MB', type: 'application/pdf' }]);
      setAdmissionDocFiles([{ name: 'Admission_Form_Approved.pdf', size: '2.4 MB', type: 'application/pdf' }]);
    }
  }, [student, reset]);

  if (!student) {
    return (
      <div className="text-center py-12">
        <h2 className="text-lg font-black text-slate-800">Profile Not Found</h2>
        <p className="text-xs text-slate-400 mt-2">The requested student ID does not match any registered records.</p>
        <Link href="/dashboard/admin/students" className="text-primary-blue hover:underline text-xs font-bold mt-4 inline-block">
          Return to Student Directory
        </Link>
      </div>
    );
  }

  const onSubmit = async (values: StudentFormValues) => {
    setIsLoading(true);
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Update details in Zustand store
    updateStudent(student.id, {
      name: values.name,
      rollNumber: values.rollNumber,
      classId: values.classId,
      section: values.section,
      parentId: values.parentId,
      contactNumber: values.contactNumber,
      gender: values.gender,
      dateOfBirth: values.dateOfBirth,
      email: values.email,
      address: values.address,
      admissionDate: values.admissionDate,
      profilePicture: profilePicFile ? URL.createObjectURL(profilePicFile) : student.profilePicture,
    });

    setIsLoading(false);
    setSuccess(true);
    setTimeout(() => {
      router.push(`/dashboard/admin/students/${student.id}`);
    }, 1200);
  };

  const selectedClassId = watch('classId');
  const handleClassChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const classId = e.target.value;
    setValue('classId', classId);
    // Auto populate section based on selected class configuration
    const cls = classes.find(c => String(c.id) === classId);
    if (cls) {
      setValue('section', cls.section);
    }
  };

  if (success) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 bg-white border border-slate-200 rounded-3xl max-w-lg mx-auto shadow-sm my-12">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6 shadow-inner animate-bounce">
          <CheckCircle size={36} />
        </div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Student Updated Successfully</h2>
        <p className="text-slate-500 font-semibold text-xs mt-2 leading-relaxed max-w-sm">
          Profile properties have been updated. Transferring back to the student details view page.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Link 
          href={`/dashboard/admin/students/${student.id}`}
          className="p-2 border border-slate-200 hover:bg-slate-55 text-slate-500 hover:text-slate-800 transition-colors rounded-xl focus:outline-none"
        >
          <ArrowLeft size={16} />
        </Link>
        <DashboardHeader
          title={`Edit Student: ${student.name}`}
          description="Update personal identification details, class stream assignments, and attached certificate attachments."
        />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Profile Picture Upload panel */}
        <div className="bg-white p-6 border border-slate-200/80 rounded-3xl shadow-sm flex flex-col items-center justify-center">
          <AvatarUpload
            value={student.profilePicture}
            onChange={(file) => setProfilePicFile(file)}
          />
        </div>

        {/* Section 1: Personal Details */}
        <FormSection title="Personal Information" description="Name, birth dates, and direct contact details">
          <InputField
            label="Full Name"
            placeholder="John Doe"
            error={errors.name?.message}
            {...register('name')}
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

          <InputField
            label="Date of Birth"
            type="date"
            error={errors.dateOfBirth?.message}
            {...register('dateOfBirth')}
          />

          <InputField
            label="Email Address (Optional)"
            placeholder="johndoe@student.edu"
            error={errors.email?.message}
            {...register('email')}
          />

          <InputField
            label="Phone Number"
            placeholder="+1 (555) 012-3456"
            error={errors.contactNumber?.message}
            {...register('contactNumber')}
          />

          <InputField
            label="Home Address"
            placeholder="123 Science Dr, Building 4"
            error={errors.address?.message}
            {...register('address')}
          />
        </FormSection>

        {/* Section 2: Academic Information */}
        <FormSection title="Academic Information" description="Class, roll, and admission parameters">
          <InputField
            label="Roll Number"
            placeholder="R-2026-X"
            error={errors.rollNumber?.message}
            {...register('rollNumber')}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Class Batch</label>
            <select
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:border-primary-blue focus:ring-4 focus:ring-blue-100 text-slate-900 transition-all font-semibold text-xs"
              value={selectedClassId}
              onChange={handleClassChange}
            >
              <option value="">Select Class</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} - Section {cls.section}
                </option>
              ))}
            </select>
            {errors.classId && <span className="text-xs text-red-500 font-semibold">{errors.classId.message}</span>}
          </div>

          <InputField
            label="Section"
            placeholder="A"
            readOnly
            helperText="Auto-assigned based on Class selection"
            error={errors.section?.message}
            {...register('section')}
          />

          <InputField
            label="Admission Date"
            type="date"
            error={errors.admissionDate?.message}
            {...register('admissionDate')}
          />
        </FormSection>

        {/* Section 3: Guardian Details */}
        <FormSection title="Guardian Linkage" description="Connect this student profile to a registered parent">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-sm font-medium text-slate-700">Link Guardian</label>
            <select
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:border-primary-blue focus:ring-4 focus:ring-blue-100 text-slate-900 transition-all font-semibold text-xs"
              {...register('parentId')}
            >
              <option value="">Select Guardian Profile</option>
              {parents.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.occupation}) — Phone: {p.phoneNumber}
                </option>
              ))}
            </select>
            {errors.parentId && <span className="text-xs text-red-500 font-semibold">{errors.parentId.message}</span>}
          </div>
        </FormSection>

        {/* Section 4: Document Uploads */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 border border-slate-200/80 rounded-3xl shadow-sm">
          <DocumentUploader
            label="Birth Certificate"
            files={birthCertFiles}
            onUpload={setBirthCertFiles}
            onRemove={(name) => setBirthCertFiles(birthCertFiles.filter(f => f.name !== name))}
          />
          <DocumentUploader
            label="Admission Documents"
            files={admissionDocFiles}
            onUpload={setAdmissionDocFiles}
            onRemove={(name) => setAdmissionDocFiles(admissionDocFiles.filter(f => f.name !== name))}
          />
        </div>

        {/* Actions bar */}
        <div className="flex items-center gap-4 justify-end">
          <SecondaryButton
            type="button"
            className="w-auto px-6"
            onClick={() => router.push(`/dashboard/admin/students/${student.id}`)}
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
