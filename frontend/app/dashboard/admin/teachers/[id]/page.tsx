'use client';

import React, { use } from 'react';
import { useRouter } from 'next/navigation';
import { useTeacherStore } from '@/store/teacherStore';
import { useClassStore } from '@/store/classStore';
import { useSubjectStore } from '@/store/subjectStore';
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
  Award,
  Layers,
  MapPin,
  TrendingUp
} from 'lucide-react';
import Link from 'next/link';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function TeacherDetails({ params }: PageProps) {
  const router = useRouter();
  const { id } = use(params);

  const { getTeacherById } = useTeacherStore();
  const { classes } = useClassStore();
  const { subjects } = useSubjectStore();

  const teacher = getTeacherById(id);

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

  // Resolve Assigned Classes & Subjects dynamically from store registries
  const assignedClasses = classes.filter((cls) => cls.classTeacherId === teacher.id);
  const assignedSubjects = subjects.filter((sub) => sub.assignedTeacherIds.includes(teacher.id));

  // Mock Timetable slots for faculty overview
  const timetableOverview = [
    { day: 'Monday', time: '09:00 AM - 10:30 AM', subject: 'Grade 11 Algebra', room: 'Room 204' },
    { day: 'Monday', time: '11:00 AM - 12:30 PM', subject: 'Grade 12 Thermodynamics', room: 'Physics Lab' },
    { day: 'Wednesday', time: '01:30 PM - 03:00 PM', subject: 'Grade 10 General Science', room: 'Room 102' },
    { day: 'Thursday', time: '09:00 AM - 10:30 AM', subject: 'Grade 11 Algebra', room: 'Room 204' },
    { day: 'Friday', time: '11:00 AM - 12:30 PM', subject: 'Grade 12 Thermodynamics', room: 'Physics Lab' }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-2">
        <Link 
          href="/dashboard/admin/teachers"
          className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors rounded-xl focus:outline-none"
        >
          <ArrowLeft size={16} />
        </Link>
        <DashboardHeader
          title={`Faculty: ${teacher.name}`}
          description={`Administer department settings, qualifications, timetables, and subject rosters for Staff Code: ${teacher.employeeId}`}
          action={
            <button
              onClick={() => router.push(`/dashboard/admin/teachers/${teacher.id}/edit`)}
              className="flex items-center gap-2 px-4 py-2 border border-slate-250 hover:bg-slate-50 text-slate-750 hover:text-slate-900 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer focus:outline-none"
            >
              <Edit2 size={14} /> Edit Profile
            </button>
          }
        />
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Profile Info Summary Card */}
        <div className="space-y-6">
          <ProfileCard
            name={teacher.name}
            role="TEACHER"
            avatarUrl={teacher.profilePicture}
            email={teacher.email}
            phoneNumber={teacher.phone}
            status={teacher.status}
          >
            <div className="space-y-3">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                Professional Details
              </span>
              <div className="grid grid-cols-2 gap-2.5 text-[10px] font-bold text-slate-500">
                <div className="bg-slate-55 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[9px]">DEPARTMENT</span>
                  <span className="text-slate-800 mt-1 block truncate">
                    {teacher.department}
                  </span>
                </div>
                <div className="bg-slate-55 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[9px]">EMPLOYEE ID</span>
                  <span className="text-slate-800 mt-1 block truncate">
                    {teacher.employeeId}
                  </span>
                </div>
              </div>
            </div>
          </ProfileCard>
        </div>

        {/* Details and Timetable Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section 1: Professional Details */}
          <DetailSection title="Qualifications & Professional Background">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InfoItem label="Full Name" value={teacher.name} icon={<User size={15} />} />
              <InfoItem label="Department / Division" value={teacher.department} icon={<Layers size={15} />} />
              <InfoItem label="Primary Qualification" value={teacher.qualification} icon={<Award size={15} />} />
              <InfoItem label="Joining Date" value={teacher.joiningDate} icon={<Calendar size={15} />} />
            </div>
          </DetailSection>

          {/* Section 2: Assigned Classes & Subjects */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Assigned Classes */}
            <DetailSection title="Class Headships">
              {assignedClasses.length > 0 ? (
                <div className="space-y-3">
                  {assignedClasses.map((cls) => (
                    <div 
                      key={cls.id}
                      onClick={() => router.push(`/dashboard/admin/classes/${cls.id}`)}
                      className="p-3 bg-slate-50 hover:bg-blue-50/20 border border-slate-100 hover:border-blue-200 rounded-xl transition-all cursor-pointer flex justify-between items-center text-xs font-bold"
                    >
                      <span className="text-slate-800">{cls.name} - Section {cls.section}</span>
                      <span className="text-[10px] text-slate-400 font-semibold">{cls.studentsCount} Students</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 font-semibold italic text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  No head classes assigned.
                </p>
              )}
            </DetailSection>

            {/* Assigned Subjects */}
            <DetailSection title="Syllabus Assignments">
              {assignedSubjects.length > 0 ? (
                <div className="space-y-3">
                  {assignedSubjects.map((sub) => (
                    <div 
                      key={sub.id}
                      onClick={() => router.push(`/dashboard/admin/subjects/${sub.id}`)}
                      className="p-3 bg-slate-50 hover:bg-blue-50/20 border border-slate-100 hover:border-blue-200 rounded-xl transition-all cursor-pointer flex justify-between items-center text-xs font-bold"
                    >
                      <span className="text-slate-800">{sub.name}</span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-blue-50 text-primary-blue border border-blue-150/50">
                        {sub.code}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 font-semibold italic text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  No subjects assigned.
                </p>
              )}
            </DetailSection>

          </div>

          {/* Section 3: Timetable Grid */}
          <DetailSection title="Weekly Schedule Overview">
            <div className="space-y-3">
              {timetableOverview.map((item, index) => (
                <div 
                  key={index}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-2xl bg-slate-50/50 border border-slate-100 hover:bg-slate-50 transition-colors text-xs font-semibold gap-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-lg text-[9px] font-black uppercase bg-slate-900 text-white shadow-sm">
                      {item.day}
                    </span>
                    <span className="text-slate-800 font-extrabold">{item.subject}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-slate-400 font-bold text-[10px]">
                    <span className="flex items-center gap-1">
                      <Clock size={12} /> {item.time}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin size={12} /> {item.room}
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
