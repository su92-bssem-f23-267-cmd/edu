'use client';

import React from 'react';
import { twMerge } from 'tailwind-merge';
import { User, UserRole } from '../../types';
import { RoleBadge } from '../dashboard/dashboard-card';
import { User as UserIcon, Mail, Phone, Calendar } from 'lucide-react';

interface UserAvatarCardProps {
  user: User | null;
  variant?: 'compact' | 'full';
  className?: string;
}

export const UserAvatarCard: React.FC<UserAvatarCardProps> = ({
  user,
  variant = 'compact',
  className,
}) => {
  if (!user) {
    return (
      <div className={twMerge("flex items-center gap-3 p-2", className)}>
        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
          <UserIcon size={18} />
        </div>
        <div>
          <div className="h-4 w-24 bg-slate-200 rounded animate-pulse" />
          <div className="h-3 w-16 bg-slate-100 rounded animate-pulse mt-1.5" />
        </div>
      </div>
    );
  }

  // Generate initials for fallback avatar
  const getInitials = (name?: string) => {
    if (!name) return '??';
    return name
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  // Role-specific gradient classes for fallback avatars
  const avatarGradients: Record<UserRole, string> = {
    ADMIN: 'from-blue-600 to-indigo-600 text-white',
    TEACHER: 'from-indigo-600 to-purple-600 text-white',
    STUDENT: 'from-emerald-500 to-teal-600 text-white',
    PARENT: 'from-amber-500 to-orange-600 text-white',
  };

  const initials = getInitials(user.name);
  const gradientClass = avatarGradients[user.role] || 'from-slate-500 to-slate-700 text-white';

  if (variant === 'compact') {
    return (
      <div className={twMerge("flex items-center gap-3 p-1 text-left", className)}>
        {/* Avatar Image or Initials */}
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="w-9 h-9 rounded-xl object-cover border border-slate-100 shadow-sm"
          />
        ) : (
          <div className={twMerge(
            "w-9 h-9 rounded-xl flex items-center justify-center text-[11px] font-black tracking-wider bg-gradient-to-br shadow-sm",
            gradientClass
          )}>
            {initials}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[12px] font-bold text-slate-900 truncate">
              {user.name}
            </span>
          </div>
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mt-0.5">
            {user.role}
          </span>
        </div>
      </div>
    );
  }

  // Full Profile card representation
  return (
    <div className={twMerge(
      "glass-panel bg-white border border-slate-100 p-6 rounded-2xl flex flex-col items-center text-center shadow-lg relative overflow-hidden",
      className
    )}>
      {/* Decorative top background stripe */}
      <div className={twMerge(
        "absolute top-0 left-0 right-0 h-2 bg-gradient-to-r",
        user.role === 'ADMIN' && 'from-blue-500 to-indigo-600',
        user.role === 'TEACHER' && 'from-indigo-500 to-purple-600',
        user.role === 'STUDENT' && 'from-emerald-400 to-teal-550',
        user.role === 'PARENT' && 'from-amber-400 to-orange-500'
      )} />

      {/* Avatar Image or Initials */}
      {user.avatarUrl ? (
        <img
          src={user.avatarUrl}
          alt={user.name}
          className="w-20 h-20 rounded-2xl object-cover border-2 border-white shadow-md relative z-10 mt-2"
        />
      ) : (
        <div className={twMerge(
          "w-20 h-20 rounded-2xl flex items-center justify-center text-xl font-black tracking-wider bg-gradient-to-br border-2 border-white shadow-md relative z-10 mt-2",
          gradientClass
        )}>
          {initials}
        </div>
      )}

      {/* Profile Details */}
      <div className="mt-4 w-full">
        <h3 className="text-base font-extrabold text-slate-900 tracking-tight leading-none">
          {user.name}
        </h3>
        
        <div className="flex justify-center mt-2.5">
          <RoleBadge role={user.role} />
        </div>

        {/* Contact Info Table */}
        <div className="mt-5 space-y-2.5 text-left text-[11px] font-semibold text-slate-500 border-t border-slate-50 pt-4">
          <div className="flex items-center gap-2">
            <Mail size={13} className="text-slate-400 shrink-0" />
            <span className="truncate">{user.email}</span>
          </div>
          {user.phoneNumber && (
            <div className="flex items-center gap-2">
              <Phone size={13} className="text-slate-400 shrink-0" />
              <span>{user.phoneNumber}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Calendar size={13} className="text-slate-400 shrink-0" />
            <span>Member since June 2026</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserAvatarCard;
