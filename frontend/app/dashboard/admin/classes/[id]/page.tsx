'use client';

import React, { use } from 'react';
import { useRouter } from 'next/navigation';
import { useClassStore } from '@/store/classStore';
import { useTeacherStore } from '@/store/teacherStore';
import { useStudentStore } from '@/store/studentStore';
import { useSubjectStore } from '@/store/subjectStore';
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
  User, 
  BookOpen, 
  Layers, 
  Calendar,
  Users,
  Compass
} from 'lucide-react';
import Link from 'next/link';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ClassDetails({ params }: PageProps) {
  const router = useRouter();
  const { id } = use(params);

  const { getClassById } = useClassStore();
  const { teachers } = useTeacherStore();
  const { students } = useStudentStore();
  const { subjects } = useSubjectStore();

  const cls = getClassById(id);

  if (!cls) {
    return (
      <div className="text-center py-12">
        <h2 className="text-lg font-black text-slate-800">Class Not Found</h2>
        <p className="text-xs text-slate-450 mt-2">The requested class batch ID does not match any registered records.</p>
        <Link href="/dashboard/admin/classes" className="text-primary-blue hover:underline text-xs font-bold mt-4 inline-block">
          Return to Class Batches
        </Link>
      </div>
    );
  }

  // Resolve Relationships dynamically from store registries
  const classTeacher = teachers.find((t) => t.id === cls.classTeacherId);
  const enrolledStudents = students.filter((s) => s.classId === cls.id);
  const offeredSubjects = subjects.filter((sub) => sub.assignedClassIds.includes(cls.id));

  // Columns for the Enrolled Students DataTable inside Class details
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
      header: 'Phone Number',
      accessorKey: 'contactNumber',
    },
    {
      header: 'Status',
      accessorKey: 'status',
      render: (row: Student) => <StatusBadge status={row.status} />
    }
  ];

  // Mobile templates for students inside class
  const studentMobileRender = (row: Student) => (
    <div className="flex justify-between items-center text-xs">
      <div>
        <h5 
          onClick={() => router.push(`/dashboard/admin/students/${row.id}`)}
          className="font-extrabold text-slate-900 hover:text-primary-blue cursor-pointer"
        >
          {row.name}
        </h5>
        <span className="text-[10px] text-slate-400 block mt-0.5">Roll: {row.rollNumber}</span>
      </div>
      <div>
        <StatusBadge status={row.status} />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-2">
        <Link 
          href="/dashboard/admin/classes"
          className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors rounded-xl focus:outline-none"
        >
          <ArrowLeft size={16} />
        </Link>
        <DashboardHeader
          title={`Class: ${cls.name} - Section ${cls.section}`}
          description={`Administer cohort seat capacity, head class teacher details, syllabus subjects offered, and review enrolled student records.`}
          action={
            <button
              onClick={() => router.push(`/dashboard/admin/classes/${cls.id}/edit`)}
              className="flex items-center gap-2 px-4 py-2 border border-slate-250 hover:bg-slate-50 text-slate-750 hover:text-slate-900 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer focus:outline-none"
            >
              <Edit2 size={14} /> Edit Class Details
            </button>
          }
        />
      </div>

      {/* Main Grid Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Column: General stats and teacher */}
        <div className="space-y-6">
          {/* General specs panel */}
          <DetailSection title="General Information">
            <div className="space-y-4">
              <InfoItem label="Stream Name" value={cls.name} icon={<Layers size={15} />} />
              <InfoItem label="Section Allocation" value={`Section ${cls.section}`} icon={<Compass size={15} />} />
              <InfoItem label="Student Capacity" value={`${enrolledStudents.length} / ${cls.capacity} Seats Filled`} icon={<Users size={15} />} />
              <InfoItem label="Class Description" value={cls.description || 'No description provided'} icon={<BookOpen size={15} />} />
            </div>
          </DetailSection>

          {/* Head Teacher info card */}
          <DetailSection title="Assigned Head Teacher">
            {classTeacher ? (
              <div 
                onClick={() => router.push(`/dashboard/admin/teachers/${classTeacher.id}`)}
                className="p-4 bg-slate-50 hover:bg-blue-50/20 border border-slate-100 hover:border-blue-200 rounded-2xl transition-all cursor-pointer flex items-center gap-3.5"
              >
                {classTeacher.profilePicture ? (
                  <img src={classTeacher.profilePicture} alt={classTeacher.name} className="w-10 h-10 rounded-xl object-cover shrink-0 animate-fade-in" />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-primary-blue flex items-center justify-center font-black text-xs shrink-0">
                    {classTeacher.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                  </div>
                )}
                <div className="min-w-0 flex-1 leading-tight text-xs">
                  <h4 className="font-extrabold text-slate-800 truncate">{classTeacher.name}</h4>
                  <span className="text-[10px] text-slate-400 font-bold block mt-1">
                    {classTeacher.department} Division • ID: {classTeacher.employeeId}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-slate-450 font-semibold italic text-center py-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                No head teacher assigned.
              </p>
            )}
          </DetailSection>
        </div>

        {/* Right Columns: offered subjects and students rosters */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section 1: Subjects offered */}
          <DetailSection title="Subjects Offered">
            {offeredSubjects.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {offeredSubjects.map((sub) => (
                  <div
                    key={sub.id}
                    onClick={() => router.push(`/dashboard/admin/subjects/${sub.id}`)}
                    className="p-3.5 bg-slate-50 hover:bg-blue-50/20 border border-slate-100 hover:border-blue-200 rounded-2xl transition-all cursor-pointer flex justify-between items-center text-xs font-bold"
                  >
                    <div className="space-y-1">
                      <span className="text-slate-850 block">{sub.name}</span>
                      <span className="text-[9px] font-black uppercase text-slate-400 block tracking-widest">{sub.code}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-blue-50 text-primary-blue border border-blue-150/50">
                      Offered
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-slate-450 font-semibold italic text-center py-5 bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                No subjects registered for this class stream.
              </p>
            )}
          </DetailSection>

          {/* Section 2: Enrolled Students List */}
          <DetailSection title="Enrolled Students Roster">
            <DataTable
              data={enrolledStudents}
              columns={studentColumns}
              mobileRender={studentMobileRender}
              onRowClick={(row) => router.push(`/dashboard/admin/students/${row.id}`)}
              emptyMessage="No students currently enrolled in this class."
            />
          </DetailSection>

        </div>

      </div>
    </div>
  );
}
