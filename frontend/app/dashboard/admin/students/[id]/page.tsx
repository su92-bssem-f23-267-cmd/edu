'use client';

import React, { use } from 'react';
import { useRouter } from 'next/navigation';
import { useStudentStore } from '@/store/studentStore';
import { useClassStore } from '@/store/classStore';
import { useParentStore } from '@/store/parentStore';
import { useDashboardStore } from '@/store/dashboardStore';
import { 
  ProfileCard, 
  DetailSection, 
  InfoItem 
} from '@/components/ui/profile-card';
import { DashboardHeader } from '@/components/dashboard/dashboard-card';
import { 
  ArrowLeft, 
  Edit2, 
  User, 
  Phone, 
  Mail, 
  Calendar, 
  BookOpen, 
  Clock, 
  Activity, 
  Award,
  DollarSign,
  CheckCircle,
  FileText
} from 'lucide-react';
import Link from 'next/link';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function StudentDetails({ params }: PageProps) {
  const router = useRouter();
  const { id } = use(params);

  const { getStudentById } = useStudentStore();
  const { classes } = useClassStore();
  const { parents } = useParentStore();
  const { feeStatusPaid, payTuitionFee } = useDashboardStore();

  const student = getStudentById(id);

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

  // Resolve Linked Class & Guardian details
  const studentClass = classes.find((c) => c.id === student.classId);
  const guardian = parents.find((p) => p.id === student.parentId);

  const handleMarkFeePaid = () => {
    payTuitionFee();
    alert('Mock fee invoice updated to Paid!');
  };

  // Mock student records
  const recentResults = [
    { name: 'Midterm physics examination', score: '82%', grade: 'A-', teacher: 'Prof. Alan Turing' },
    { name: 'Linear Algebra Unit Quiz 2', score: '80%', grade: 'B+', teacher: 'Dr. Sarah Jenkins' },
    { name: 'Organic Chemistry Basics Lab 1', score: '94%', grade: 'A+', teacher: 'Marie Curie' }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-2">
        <Link 
          href="/dashboard/admin/students"
          className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors rounded-xl focus:outline-none"
        >
          <ArrowLeft size={16} />
        </Link>
        <DashboardHeader
          title={`Student: ${student.name}`}
          description={`Review syllabus progress, attendance schedules, and link profiles for Roll: ${student.rollNumber}`}
          action={
            <button
              onClick={() => router.push(`/dashboard/admin/students/${student.id}/edit`)}
              className="flex items-center gap-2 px-4 py-2 border border-slate-250 hover:bg-slate-50 text-slate-750 hover:text-slate-900 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer focus:outline-none"
            >
              <Edit2 size={14} /> Edit Profile
            </button>
          }
        />
      </div>

      {/* Main Grid Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Column: Core Profile Info Card */}
        <div className="space-y-6">
          <ProfileCard
            name={student.name}
            role="STUDENT"
            avatarUrl={student.profilePicture}
            email={student.email || 'No email provided'}
            phoneNumber={student.contactNumber}
            status={student.status}
          >
            <div className="space-y-3">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                Quick Academic Summary
              </span>
              <div className="grid grid-cols-2 gap-2.5 text-[10px] font-bold text-slate-500">
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[9px]">CLASS</span>
                  <span className="text-slate-800 mt-1 block truncate">
                    {studentClass ? `${studentClass.name} - ${studentClass.section}` : 'Unassigned'}
                  </span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[9px]">ROLL NO</span>
                  <span className="text-slate-800 mt-1 block truncate">
                    {student.rollNumber}
                  </span>
                </div>
              </div>
            </div>
          </ProfileCard>
        </div>

        {/* Right Columns: Detail Sections */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section 1: Personal Details */}
          <DetailSection title="Personal Information">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InfoItem label="Full Name" value={student.name} icon={<User size={15} />} />
              <InfoItem label="Gender / Sex" value={student.gender} icon={<User size={15} />} />
              <InfoItem label="Date of Birth" value={student.dateOfBirth} icon={<Calendar size={15} />} />
              <InfoItem label="Direct Address" value={student.address} icon={<FileText size={15} />} />
            </div>
          </DetailSection>

          {/* Section 2: Academic details */}
          <DetailSection title="Academic details">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InfoItem 
                label="Primary Class Stream" 
                value={studentClass ? `${studentClass.name} - ${studentClass.section} (${studentClass.description || ''})` : 'Unassigned'}
                icon={<BookOpen size={15} />}
              />
              <InfoItem label="Class Enrollment Capacity" value={studentClass ? `${studentClass.studentsCount} / ${studentClass.capacity} Students` : '—'} icon={<User size={15} />} />
              <InfoItem label="Admission Date" value={student.admissionDate} icon={<Calendar size={15} />} />
              <InfoItem label="Roll Code" value={student.rollNumber} icon={<Clock size={15} />} />
            </div>
          </DetailSection>

          {/* Section 3: Guardian Details */}
          {guardian && (
            <DetailSection title="Linked Guardian/Parent Details">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoItem label="Parent Name" value={guardian.name} icon={<User size={15} />} />
                <InfoItem label="Parent Occupation" value={guardian.occupation} icon={<Activity size={15} />} />
                <InfoItem label="Primary Telephone" value={guardian.phoneNumber} icon={<Phone size={15} />} />
                <InfoItem label="Guardian Email" value={guardian.email} icon={<Mail size={15} />} />
              </div>
            </DetailSection>
          )}

          {/* Section 4: Attendance & Fee Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Attendance progress card */}
            <DetailSection title="Attendance Summary">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-3xl font-black text-slate-900 leading-none">98.2%</h4>
                  <p className="text-[10px] text-slate-400 mt-2 font-semibold">
                    44 lectures attended, 1 excused slot.
                  </p>
                </div>
                <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shrink-0 shadow-inner">
                  <Activity size={20} />
                </div>
              </div>
            </DetailSection>

            {/* Invoicing summary card */}
            <DetailSection title="Tuition Fee Status">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className={`text-xl font-black leading-none ${feeStatusPaid ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {feeStatusPaid ? 'Syllabus Paid' : '$320.00 Due'}
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-2 font-semibold">
                    {feeStatusPaid ? 'Receipt ref: #EP-99120-P' : 'Due date: July 1st, 2026'}
                  </p>
                  {!feeStatusPaid && (
                    <button
                      onClick={handleMarkFeePaid}
                      className="mt-3 text-[10px] font-black text-primary-blue hover:text-blue-700 transition-colors flex items-center gap-0.5 focus:outline-none cursor-pointer"
                    >
                      <DollarSign size={10} /> Mark as Paid
                    </button>
                  )}
                </div>
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-inner ${feeStatusPaid ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                  <DollarSign size={20} />
                </div>
              </div>
            </DetailSection>

          </div>

          {/* Section 5: Recent results */}
          <DetailSection title="Recent Exam Marks">
            <div className="space-y-3">
              {recentResults.map((res, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/50 text-xs font-semibold"
                >
                  <div className="space-y-1">
                    <h5 className="font-extrabold text-slate-800">{res.name}</h5>
                    <span className="text-[9px] text-slate-400 font-bold block">{res.teacher}</span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <span className="text-slate-800 font-extrabold text-xs">{res.score}</span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-blue-50 text-primary-blue border border-blue-150/50">
                      {res.grade}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </DetailSection>

        </div>

      </div>
    </div>
  );
}
