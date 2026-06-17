'use client';

import React, { use } from 'react';
import { useRouter } from 'next/navigation';
import { useSubjectStore } from '@/store/subjectStore';
import { useClassStore } from '@/store/classStore';
import { useTeacherStore } from '@/store/teacherStore';
import { useStudentStore } from '@/store/studentStore';
import { 
  DetailSection, 
  InfoItem 
} from '@/components/ui/profile-card';
import { DashboardHeader } from '@/components/dashboard/dashboard-card';
import { DataTable, StatusBadge, Column } from '@/components/ui/data-table';
import { Student } from '@/types/academic';
import { 
  ArrowLeft, 
  Edit2, 
  BookOpen, 
  FolderGit, 
  CheckCircle2, 
  Users,
  GraduationCap
} from 'lucide-react';
import Link from 'next/link';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function SubjectDetails({ params }: PageProps) {
  const router = useRouter();
  const { id } = use(params);

  const { getSubjectById } = useSubjectStore();
  const { classes } = useClassStore();
  const { teachers } = useTeacherStore();
  const { students } = useStudentStore();

  const sub = getSubjectById(id);

  if (!sub) {
    return (
      <div className="text-center py-12">
        <h2 className="text-lg font-black text-slate-800">Subject Not Found</h2>
        <p className="text-xs text-slate-400 mt-2">The requested subject ID does not match any registered curriculum records.</p>
        <Link href="/dashboard/admin/subjects" className="text-primary-blue hover:underline text-xs font-bold mt-4 inline-block">
          Return to Subjects Directory
        </Link>
      </div>
    );
  }

  // Resolve Relationships dynamically
  const assignedClasses = classes.filter((c) => sub.assignedClassIds.includes(c.id));
  const assignedTeachers = teachers.filter((t) => sub.assignedTeacherIds.includes(t.id));
  
  // Enrolled students are those in the assigned classes
  const enrolledStudents = students.filter((s) => sub.assignedClassIds.includes(s.classId));

  // Columns for the Enrolled Students DataTable
  const studentColumns: Column<Student>[] = [
    {
      header: 'Roll No',
      accessorKey: 'rollNumber',
    },
    {
      header: 'Student Name',
      accessorKey: 'name',
      render: (row: Student) => (
        <Link href={`/dashboard/admin/students/${row.id}`} className="text-slate-900 font-extrabold hover:underline hover:text-primary-blue">
          {row.name}
        </Link>
      )
    },
    {
      header: 'Class & Section',
      accessorKey: 'classId',
      render: (row: Student) => {
        const c = classes.find(cls => cls.id === row.classId);
        return c ? `${c.name} - ${c.section}` : 'Unassigned';
      }
    },
    {
      header: 'Status',
      accessorKey: 'status',
      render: (row: Student) => <StatusBadge status={row.status} />
    }
  ];

  // Mobile templates for students inside subject
  const studentMobileRender = (row: Student) => {
    const c = classes.find(cls => cls.id === row.classId);
    return (
      <div className="flex justify-between items-center text-xs">
        <div>
          <h5 
            onClick={() => router.push(`/dashboard/admin/students/${row.id}`)}
            className="font-extrabold text-slate-900 hover:text-primary-blue cursor-pointer"
          >
            {row.name}
          </h5>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            Class: {c ? `${c.name} (${c.section})` : '—'} • Roll: {row.rollNumber}
          </span>
        </div>
        <StatusBadge status={row.status} />
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-2">
        <Link 
          href="/dashboard/admin/subjects"
          className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors rounded-xl focus:outline-none"
        >
          <ArrowLeft size={16} />
        </Link>
        <DashboardHeader
          title={`${sub.name} (${sub.code})`}
          description="View syllabus details, coordinate faculty mapping, stream alignment, and view students attending."
          action={
            <button
              onClick={() => router.push(`/dashboard/admin/subjects/${sub.id}/edit`)}
              className="flex items-center gap-2 px-4 py-2 border border-slate-250 hover:bg-slate-50 text-slate-750 hover:text-slate-900 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer focus:outline-none"
            >
              <Edit2 size={14} /> Edit Subject
            </button>
          }
        />
      </div>

      {/* Main Grid Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Column: General stats and status */}
        <div className="space-y-6">
          <DetailSection title="General Information">
            <div className="space-y-4">
              <InfoItem label="Subject Name" value={sub.name} icon={<BookOpen size={15} />} />
              <InfoItem label="Subject Code" value={sub.code} icon={<FolderGit size={15} />} />
              <InfoItem label="Status Badge" value={sub.status} icon={<CheckCircle2 size={15} />} />
              <InfoItem label="Syllabus Scope" value={sub.description || 'No description provided'} icon={<BookOpen size={15} />} />
            </div>
          </DetailSection>

          {/* Assigned Classes card */}
          <DetailSection title="Enrolled Class Streams">
            {assignedClasses.length > 0 ? (
              <div className="grid grid-cols-1 gap-2.5">
                {assignedClasses.map((cls) => (
                  <div 
                    key={cls.id}
                    onClick={() => router.push(`/dashboard/admin/classes/${cls.id}`)}
                    className="p-3 bg-slate-50 hover:bg-blue-50/20 border border-slate-100 hover:border-blue-200 rounded-2xl transition-all cursor-pointer flex items-center justify-between"
                  >
                    <div className="text-xs">
                      <span className="block font-black text-slate-800">{cls.name}</span>
                      <span className="block text-[10px] text-slate-400 font-bold mt-0.5">Section {cls.section}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[9px] bg-slate-200 text-slate-700 font-extrabold">
                      Stream
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-slate-450 font-semibold italic text-center py-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                No classes assigned to this subject.
              </p>
            )}
          </DetailSection>
        </div>

        {/* Right Columns: teachers list and registered students */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section 1: Assigned Faculty Teachers */}
          <DetailSection title="Specialist Lecturers & Faculty">
            {assignedTeachers.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {assignedTeachers.map((teach) => (
                  <div
                    key={teach.id}
                    onClick={() => router.push(`/dashboard/admin/teachers/${teach.id}`)}
                    className="p-3.5 bg-slate-50 hover:bg-blue-50/20 border border-slate-100 hover:border-blue-200 rounded-2xl transition-all cursor-pointer flex items-center gap-3.5"
                  >
                    {teach.profilePicture ? (
                      <img src={teach.profilePicture} alt={teach.name} className="w-10 h-10 rounded-xl object-cover shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-primary-blue flex items-center justify-center font-black text-xs shrink-0">
                        {teach.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                      </div>
                    )}
                    <div className="min-w-0 flex-1 leading-tight text-xs">
                      <h4 className="font-extrabold text-slate-800 truncate">{teach.name}</h4>
                      <span className="text-[10px] text-slate-400 font-bold block mt-1">
                        {teach.department} Department • ID: {teach.employeeId}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-slate-450 font-semibold italic text-center py-5 bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                No specialist teachers assigned.
              </p>
            )}
          </DetailSection>

          {/* Section 2: Enrolled Students List */}
          <DetailSection title="Attending Students Roster">
            <DataTable
              data={enrolledStudents}
              columns={studentColumns}
              mobileRender={studentMobileRender}
              onRowClick={(row) => router.push(`/dashboard/admin/students/${row.id}`)}
              emptyMessage="No students are currently enrolled in classes mapped to this subject."
            />
          </DetailSection>

        </div>

      </div>
    </div>
  );
}
