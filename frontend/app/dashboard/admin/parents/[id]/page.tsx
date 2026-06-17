'use client';

import React, { use } from 'react';
import { useRouter } from 'next/navigation';
import { useParentStore } from '@/store/parentStore';
import { useStudentStore } from '@/store/studentStore';
import { useClassStore } from '@/store/classStore';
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
  Home, 
  Briefcase, 
  Award,
  BellRing,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import { twMerge } from 'tailwind-merge';
import { getChildMockStats } from '@/components/parent/child-components';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ParentDetails({ params }: PageProps) {
  const router = useRouter();
  const { id } = use(params);

  const { getParentById, studentFees } = useParentStore();
  const { students } = useStudentStore();
  const { classes } = useClassStore();

  const parent = getParentById(id);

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

  // Resolve Linked children profiles dynamically from store
  const linkedChildren = students.filter((s) => parent.childrenIds.includes(s.id));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-2">
        <Link 
          href="/dashboard/admin/parents"
          className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors rounded-xl focus:outline-none"
        >
          <ArrowLeft size={16} />
        </Link>
        <DashboardHeader
          title={`Guardian: ${parent.name}`}
          description={`Review direct contact details, primary home address, child links, and notification settings.`}
          action={
            <button
              onClick={() => router.push(`/dashboard/admin/parents/${parent.id}/edit`)}
              className="flex items-center gap-2 px-4 py-2 border border-slate-250 hover:bg-slate-50 text-slate-750 hover:text-slate-900 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer focus:outline-none"
            >
              <Edit2 size={14} /> Edit Profile
            </button>
          }
        />
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left column: Core profile Info card */}
        <div className="space-y-6">
          <ProfileCard
            name={parent.name}
            role="PARENT"
            email={parent.email}
            phoneNumber={parent.phoneNumber}
            status={parent.status}
          >
            <div className="space-y-3">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                Employment Details
              </span>
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-primary-blue flex items-center justify-center shrink-0">
                  <Briefcase size={14} />
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-bold">OCCUPATION</span>
                  <span className="text-slate-800 font-extrabold text-xs block mt-0.5">{parent.occupation}</span>
                </div>
              </div>
            </div>
          </ProfileCard>
        </div>

        {/* Right columns: Detail lists */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section 1: Contact Information */}
          <DetailSection title="Personal Contact & Address">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InfoItem label="Full Name" value={parent.name} icon={<User size={15} />} />
              <InfoItem label="Guardian Occupation" value={parent.occupation} icon={<Briefcase size={15} />} />
              <InfoItem label="Primary Telephone" value={parent.phoneNumber} icon={<Phone size={15} />} />
              <InfoItem label="Email Address" value={parent.email} icon={<Mail size={15} />} />
              <div className="sm:col-span-2">
                <InfoItem label="Registered Home Address" value={parent.address} icon={<Home size={15} />} />
              </div>
            </div>
          </DetailSection>

          {/* Section 2: Children Information */}
          <DetailSection title="Linked Children/Students">
            {linkedChildren.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {linkedChildren.map((child) => {
                  const childClass = classes.find(c => c.id === child.classId);
                  const stats = getChildMockStats(child.id);
                  const feeStatus = studentFees[child.id] || { isPaid: stats.feesPaid, amount: stats.amount };

                  return (
                    <div 
                      key={child.id}
                      className="p-4 bg-white border border-slate-200/85 rounded-2xl shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between gap-3.5"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-3">
                          {child.profilePicture ? (
                            <img src={child.profilePicture} alt={child.name} className="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-150" />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-blue-50 text-primary-blue flex items-center justify-center font-black text-xs shrink-0 border border-blue-100">
                              {child.name.split(' ').map((n: string) => n[0]).slice(0, 2).join('')}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h4 className="text-xs font-black text-slate-900 truncate leading-none">{child.name}</h4>
                            <span className="text-[9px] text-slate-450 block font-bold mt-1">
                              Class {childClass ? `${childClass.name} (${childClass.section})` : 'Unassigned'}
                            </span>
                            <span className="text-[9px] text-slate-400 block font-medium mt-0.5">
                              Roll No: {child.rollNumber}
                            </span>
                          </div>
                        </div>

                        <span className={twMerge(
                          "text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border shrink-0",
                          feeStatus.isPaid 
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                            : "bg-amber-50 text-amber-700 border-amber-100"
                        )}>
                          {feeStatus.isPaid ? 'Settled' : 'Pending'}
                        </span>
                      </div>

                      {/* Stat Metrics Grid */}
                      <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100/75 text-center">
                        <div>
                          <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-widest block">Attendance</span>
                          <span className="text-2xs font-black text-slate-800 block mt-0.5">{stats.attendance}%</span>
                        </div>
                        <div>
                          <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-widest block">Grade Avg</span>
                          <span className="text-2xs font-black text-slate-800 block mt-0.5">{stats.gradeAverage.split(' ')[0]}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => router.push(`/dashboard/admin/students/${child.id}`)}
                        className="w-full py-1.5 bg-slate-50 hover:bg-blue-50/50 hover:text-primary-blue text-slate-700 rounded-lg text-[10px] font-bold border border-slate-200 hover:border-blue-200 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        View Student Profile
                        <ArrowRight size={11} />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 font-semibold italic text-center py-5 bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                No child profiles linked to this parent account.
              </p>
            )}
          </DetailSection>

          {/* Section 3: Notification channels preferences */}
          <DetailSection title="Communication Preferences">
            <div className="flex flex-wrap gap-3">
              {(parent.communicationPreferences || ['Email', 'SMS']).map((pref) => (
                <div 
                  key={pref}
                  className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-100 text-xs font-bold text-slate-700 flex items-center gap-2"
                >
                  <BellRing size={13} className="text-slate-400 shrink-0" />
                  <span>Alert via {pref} Channels</span>
                </div>
              ))}
            </div>
          </DetailSection>

        </div>

      </div>
    </div>
  );
}
