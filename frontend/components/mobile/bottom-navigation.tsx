'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Bell, 
  Calendar, 
  Users, 
  BookOpen, 
  Award 
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import { useUiStore } from '../../store/uiStore';
import { ROUTE_PATHS } from '../../constants';
import { FloatingActionButton, QuickActionMenu } from './quick-action-menu';
import { twMerge } from 'tailwind-merge';
import { BottomNavItem } from '../../types/navigation';

export const BottomNavigation: React.FC = () => {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { getUnreadCount } = useNotificationStore();
  const { isQuickActionMenuOpen, toggleQuickActionMenu } = useUiStore();

  if (!user) {
    return null; // Do not render if the user is unauthenticated
  }

  const unreadCount = getUnreadCount();
  const dashboardPath = ROUTE_PATHS.DASHBOARD[user.role] || ROUTE_PATHS.HOME;

  // Generate dynamic bottom navigation tabs based on user role
  const getNavItems = (): BottomNavItem[] => {
    const defaultTabs: BottomNavItem[] = [
      {
        label: 'Dashboard',
        icon: <LayoutDashboard size={20} />,
        href: dashboardPath,
        active: pathname === dashboardPath,
      },
    ];

    // Second slot: Role-specific list
    if (user.role === 'ADMIN') {
      defaultTabs.push({
        label: 'Students',
        icon: <Users size={20} />,
        href: '/dashboard/admin/students',
        active: pathname === '/dashboard/admin/students',
      });
    } else if (user.role === 'TEACHER') {
      defaultTabs.push({
        label: 'Batches',
        icon: <BookOpen size={20} />,
        href: '#batches',
        active: pathname === '#batches',
      });
    } else if (user.role === 'STUDENT') {
      defaultTabs.push({
        label: 'Subjects',
        icon: <BookOpen size={20} />,
        href: '#materials',
        active: pathname === '#materials',
      });
    } else { // PARENT
      defaultTabs.push({
        label: 'Grades',
        icon: <Award size={20} />,
        href: '#grades',
        active: pathname === '#grades',
      });
    }

    // Third slot: Empty placeholder for Floating Action Button
    defaultTabs.push({
      label: 'Actions',
      icon: null,
      href: '',
      active: false,
    });

    // Fourth slot: Schedules Calendar
    defaultTabs.push({
      label: 'Calendar',
      icon: <Calendar size={20} />,
      href: '/dashboard/calendar',
      active: pathname.startsWith('/dashboard/calendar'),
    });

    // Fifth slot: Alerts/Notifications
    defaultTabs.push({
      label: 'Alerts',
      icon: (
        <div className="relative">
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-red-500 text-[8px] font-black text-white flex items-center justify-center border border-white animate-pulse">
              {unreadCount}
            </span>
          )}
        </div>
      ),
      href: '/dashboard/notifications',
      active: pathname.startsWith('/dashboard/notifications') || pathname.endsWith('/notifications'),
    });

    return defaultTabs;
  };

  const navItems = getNavItems();

  return (
    <>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-t border-slate-200/80 rounded-t-[24px] shadow-2xl py-2 px-3 flex items-center justify-between pb-safe">
        {navItems.map((item, index) => {
          // Render central actions button separately
          if (index === 2) {
            return (
              <div key="actions-btn" className="relative flex justify-center w-12 h-12">
                <FloatingActionButton
                  isOpen={isQuickActionMenuOpen}
                  onClick={toggleQuickActionMenu}
                />
              </div>
            );
          }

          return (
            <Link
              key={item.label}
              href={item.href}
              className={twMerge(
                'flex flex-col items-center gap-1 py-1 rounded-xl text-center flex-1 transition-all active:scale-95 cursor-pointer',
                item.active
                  ? 'text-primary-blue font-bold'
                  : 'text-slate-400 active:text-slate-650'
              )}
            >
              <div className="relative transition-transform duration-200">
                {item.icon}
              </div>
              <span className="text-[9px] tracking-wide uppercase font-black">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Floating Action Menu Drawer */}
      <QuickActionMenu />
    </>
  );
};

export default BottomNavigation;
