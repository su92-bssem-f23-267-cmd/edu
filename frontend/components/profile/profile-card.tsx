import React from 'react';
import { User } from '../../types';
import { User as UserIcon, Mail, Phone, Calendar, MapPin, Award, UserCheck, Shield } from 'lucide-react';
import { Button } from '../ui/button';
import Link from 'next/link';

interface ProfileCardProps {
  user: User;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({ user }) => {
  const infoItems = [
    { label: 'Email Address', value: user.email, icon: <Mail size={14} className="text-blue-500" /> },
    { label: 'Contact Number', value: user.phoneNumber || '+1 (555) 019-2834', icon: <Phone size={14} className="text-emerald-500" /> },
    { label: 'Gender Type', value: user.gender || 'Not Specified', icon: <UserIcon size={14} className="text-purple-500" /> },
    { label: 'Date of Birth', value: user.dateOfBirth || '1995-08-15', icon: <Calendar size={14} className="text-amber-500" /> },
    { label: 'Residential Address', value: user.address || '456 Education Avenue, Science Wing', icon: <MapPin size={14} className="text-rose-500" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Avatar Header Box */}
      <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 flex flex-col md:flex-row items-center gap-6 shadow-sm">
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="w-24 h-24 rounded-2xl object-cover border-2 border-primary-blue/30 shadow-md"
          />
        ) : (
          <div className="w-24 h-24 rounded-2xl bg-blue-50 dark:bg-blue-950/45 text-primary-blue dark:text-neon-blue flex items-center justify-center border border-blue-100 dark:border-blue-900/30 shrink-0">
            <UserCheck size={36} />
          </div>
        )}
        
        <div className="flex-grow space-y-2.5 text-center md:text-left">
          <div>
            <span className="text-[10px] font-black text-primary-blue dark:text-neon-blue uppercase tracking-widest leading-none bg-blue-50 dark:bg-blue-950/60 border border-blue-100/30 px-2.5 py-0.5 rounded-md inline-block">
              {user.role.replace('_', ' ')}
            </span>
            <h2 className="text-xl font-black text-slate-800 dark:text-white mt-2 leading-none">{user.name}</h2>
          </div>
          
          <div className="flex flex-wrap justify-center md:justify-start gap-3 text-2xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1"><Award size={12} /> ID: {user.rollNumber || user.employeeId || 'USR-094'}</span>
            <span className="flex items-center gap-1"><Shield size={12} /> Status: <span className="text-emerald-500 font-bold">Active</span></span>
          </div>
        </div>

        <Link href="/dashboard/profile/edit" passHref className="md:ml-auto">
          <Button className="bg-primary-blue hover:bg-blue-700 text-white font-semibold text-xs h-9 px-5 shadow-sm rounded-xl cursor-pointer">
            Edit Profile
          </Button>
        </Link>
      </div>

      {/* Profile Detail Grid */}
      <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 md:p-8 space-y-5">
        <div>
          <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Personal Information</h3>
          <p className="text-3xs text-slate-400 dark:text-slate-500 mt-0.5">Securely recorded database info values.</p>
        </div>

        <hr className="border-slate-100 dark:border-slate-800/80" />

        <div className="grid gap-5 sm:grid-cols-2">
          {infoItems.map((item, index) => (
            <div
              key={index}
              className="flex items-start gap-3.5 p-3 rounded-2xl border border-slate-50 dark:border-slate-900 bg-slate-50/20 dark:bg-slate-950/20"
            >
              <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-950 flex items-center justify-center shadow-xs shrink-0 border border-slate-100/50 dark:border-slate-800/50">
                {item.icon}
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block leading-none">
                  {item.label}
                </span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block mt-1.5 truncate">
                  {item.value}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;
