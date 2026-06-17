'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';
import { ROUTE_PATHS } from '../../constants';
import {
  GraduationCap,
  Home,
  Users,
  Calendar,
  DollarSign,
  BookOpen,
  ClipboardList,
  CheckSquare,
  Award,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Shield,
  Clock,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { twMerge } from 'tailwind-merge';

interface MenuItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { isSidebarCollapsed, toggleSidebarCollapsed } = useUiStore();
  const [isHovered, setIsHovered] = useState(false);

  const handleLogout = () => {
    logout();
    router.push(ROUTE_PATHS.LOGIN);
  };

  const isCollapsed = isSidebarCollapsed && !isHovered;

  // Role based navigation menu configurations (No SUPER_ADMIN)
  const menuConfig: Record<string, MenuItem[]> = {
    ADMIN: [
      { label: 'Admin Dashboard', href: '/dashboard/admin', icon: <Home size={18} /> },
      { label: 'Student Directory', href: '/dashboard/admin/students', icon: <Users size={18} /> },
      { label: 'Parent Profiles', href: '/dashboard/admin/parents', icon: <Users size={18} /> },
      { label: 'Teaching Faculty', href: '/dashboard/admin/teachers', icon: <GraduationCap size={18} /> },
      { label: 'Class Streams', href: '/dashboard/admin/classes', icon: <BookOpen size={18} /> },
      { label: 'Class Schedules', href: '/dashboard/calendar', icon: <Calendar size={18} /> },
      { label: 'Manage Exams', href: '/dashboard/admin/exams', icon: <ClipboardList size={18} /> },
      { label: 'Question Bank', href: '/dashboard/admin/question-bank', icon: <BookOpen size={18} /> },
      { label: 'Student Results', href: '/dashboard/admin/results', icon: <Award size={18} /> },
      { label: 'System Audit Logs', href: '/dashboard/admin/audit-logs', icon: <Clock size={18} /> },
    ],
    TEACHER: [
      { label: 'Faculty Portal', href: '/dashboard/teacher', icon: <Home size={18} /> },
      { label: 'Calendar Schedule', href: '/dashboard/calendar', icon: <Calendar size={18} /> },
      { label: 'Exam Timetables', href: '/dashboard/teacher/exams', icon: <ClipboardList size={18} /> },
      { label: 'Question Library', href: '/dashboard/teacher/question-bank', icon: <BookOpen size={18} /> },
      { label: 'Marks & Results', href: '/dashboard/teacher/results', icon: <Award size={18} /> },
    ],
    STUDENT: [
      { label: 'Syllabus Home', href: '/dashboard/student', icon: <Home size={18} /> },
      { label: 'Class Calendar', href: '/dashboard/calendar', icon: <Calendar size={18} /> },
      { label: 'My Exams', href: '/dashboard/student/exams', icon: <ClipboardList size={18} /> },
      { label: 'Term Results', href: '/dashboard/student/results', icon: <Award size={18} /> },
    ],
    PARENT: [
      { label: 'Guardian Home', href: '/dashboard/parent', icon: <Home size={18} /> },
      { label: 'My Children', href: '/dashboard/parent/children', icon: <Users size={18} /> },
      { label: 'Schedules Calendar', href: '/dashboard/calendar', icon: <Calendar size={18} /> },
      { label: 'Child Exams', href: '/dashboard/parent/exams', icon: <ClipboardList size={18} /> },
      { label: 'Child Grades', href: '/dashboard/parent/results', icon: <Award size={18} /> },
    ],
  };

  const menuItems = user ? menuConfig[user.role] || [] : [];

  return (
    <motion.aside
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      animate={{ width: isCollapsed ? 76 : 260 }}
      transition={{ type: 'spring', damping: 20, stiffness: 200 }}
      className="hidden md:flex flex-col bg-slate-900 text-slate-300 h-screen sticky top-0 left-0 z-40 border-r border-slate-800 shrink-0 overflow-x-hidden"
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary-blue text-white flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
            <GraduationCap size={20} />
          </div>
          {!isCollapsed && (
            <span className="font-extrabold text-lg text-white tracking-tight">
              Edu<span className="text-primary-blue">Pulse</span>
            </span>
          )}
        </Link>
      </div>

      {/* Menu Links List */}
      <nav className="flex-grow py-6 px-3 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={twMerge(
                'flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-xs font-bold transition-all relative group cursor-pointer hover:bg-slate-800 hover:text-white',
                isActive
                  ? 'bg-primary-blue hover:bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                  : 'text-slate-400'
              )}
            >
              <span className="shrink-0">{item.icon}</span>
              {!isCollapsed && (
                <span className="truncate tracking-wide">{item.label}</span>
              )}

              {/* Tooltip on Collapsed Sidebar */}
              {isCollapsed && (
                <div className="absolute left-16 bg-slate-950 text-white text-[10px] font-black uppercase tracking-wider py-1.5 px-3 rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Collapse Toggle Button (Desktop Only) */}
      <div className="px-3 py-2 border-t border-slate-800 bg-slate-900/50 flex justify-end">
        <button
          onClick={toggleSidebarCollapsed}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors focus:outline-none"
          title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isSidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* User Session Footer Panel */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 truncate min-w-0">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="w-8 h-8 rounded-lg object-cover shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-slate-800 text-slate-350 flex items-center justify-center shrink-0">
                <Shield size={16} />
              </div>
            )}
            {!isCollapsed && (
              <div className="truncate text-left leading-none">
                <p className="text-xs font-bold text-white truncate">{user?.name}</p>
                <span className="text-[9px] font-bold text-primary-blue uppercase tracking-widest leading-none mt-1.5 inline-block">
                  {user?.role.replace('_', ' ')}
                </span>
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            className={twMerge(
              'p-2 rounded-xl hover:bg-red-500/10 hover:text-red-500 text-slate-500 transition-all cursor-pointer focus:outline-none shrink-0',
              isCollapsed && 'w-full flex justify-center'
            )}
            title="Sign Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
