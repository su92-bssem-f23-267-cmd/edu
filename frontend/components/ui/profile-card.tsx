'use client';

import React from 'react';
import { twMerge } from 'tailwind-merge';
import { motion } from 'framer-motion';
import { UserRole } from '../../types';
import { RoleBadge } from '../dashboard/dashboard-card';

// --- InfoItem Component ---
interface InfoItemProps {
  label: string;
  value: string | number | React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

export const InfoItem: React.FC<InfoItemProps> = ({ label, value, icon, className }) => {
  return (
    <div className={twMerge('flex items-start gap-3 p-3 rounded-xl bg-slate-50/50 border border-slate-100 hover:bg-slate-50 transition-colors', className)}>
      {icon && (
        <div className="w-8 h-8 rounded-lg bg-blue-50 text-primary-blue flex items-center justify-center shrink-0 shadow-sm mt-0.5">
          {icon}
        </div>
      )}
      <div className="min-w-0 flex-grow">
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block leading-none">
          {label}
        </span>
        <span className="text-xs font-bold text-slate-800 block mt-1.5 break-words">
          {value || '—'}
        </span>
      </div>
    </div>
  );
};

// --- DetailSection Component ---
interface DetailSectionProps {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const DetailSection: React.FC<DetailSectionProps> = ({ title, children, action, className }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={twMerge('bg-white p-6 border border-slate-200/80 rounded-3xl shadow-sm', className)}
    >
      <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-100">
        <h3 className="text-sm font-black text-slate-900 tracking-tight uppercase leading-none">
          {title}
        </h3>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div>
        {children}
      </div>
    </motion.div>
  );
};

// --- ProfileCard Component ---
interface ProfileCardProps {
  name: string;
  role: UserRole;
  avatarUrl?: string;
  email: string;
  phoneNumber?: string;
  status: 'Active' | 'Inactive';
  children?: React.ReactNode;
  className?: string;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  name,
  role,
  avatarUrl,
  email,
  phoneNumber,
  status,
  children,
  className,
}) => {
  const getInitials = (n: string) => {
    return n.split(' ').map((val) => val[0]).slice(0, 2).join('').toUpperCase();
  };

  const gradients: Record<UserRole, string> = {
    ADMIN: 'from-blue-600 to-indigo-600',
    TEACHER: 'from-indigo-600 to-purple-600',
    STUDENT: 'from-emerald-500 to-teal-600',
    PARENT: 'from-amber-500 to-orange-600',
  };

  const gradient = gradients[role] || 'from-slate-500 to-slate-700';
  const isActive = status.toLowerCase() === 'active';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={twMerge(
        'bg-white border border-slate-200/80 rounded-3xl shadow-sm overflow-hidden flex flex-col relative',
        className
      )}
    >
      {/* Visual Stripe */}
      <div className={twMerge('h-24 bg-gradient-to-r relative', gradient)}>
        <div className="absolute top-4 right-4">
          <span className={twMerge(
            'px-2.5 py-0.5 rounded-lg text-[9px] font-black uppercase border shadow-sm tracking-wider',
            isActive 
              ? 'bg-emerald-500 text-white border-emerald-400' 
              : 'bg-slate-750 text-white border-slate-650'
          )}>
            {status}
          </span>
        </div>
      </div>

      {/* Avatar Container */}
      <div className="px-6 pb-6 flex flex-col items-center -mt-12 text-center flex-1">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={name}
            className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-md mb-4"
          />
        ) : (
          <div className={twMerge(
            "w-24 h-24 rounded-2xl flex items-center justify-center text-2xl font-black text-white border-4 border-white shadow-md bg-gradient-to-br mb-4",
            gradient
          )}>
            {getInitials(name)}
          </div>
        )}

        <h2 className="text-lg font-black text-slate-900 leading-tight tracking-tight">
          {name}
        </h2>
        <div className="mt-2">
          <RoleBadge role={role} />
        </div>

        {/* Core fields */}
        <div className="w-full mt-6 space-y-2.5 text-xs text-left border-t border-slate-50 pt-5">
          <div className="flex justify-between text-slate-500 font-semibold">
            <span>Email Address</span>
            <span className="text-slate-800 font-bold truncate max-w-[150px]" title={email}>
              {email}
            </span>
          </div>
          {phoneNumber && (
            <div className="flex justify-between text-slate-500 font-semibold">
              <span>Contact Phone</span>
              <span className="text-slate-800 font-bold">{phoneNumber}</span>
            </div>
          )}
        </div>

        {/* Extra nested panel inside ProfileCard */}
        {children && (
          <div className="w-full mt-6 border-t border-slate-100 pt-5 text-left">
            {children}
          </div>
        )}
      </div>
    </motion.div>
  );
};
export default ProfileCard;
