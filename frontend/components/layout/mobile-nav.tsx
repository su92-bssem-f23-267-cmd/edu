'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, LayoutDashboard, User as UserIcon, LogOut } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { ROUTE_PATHS } from '../../constants';

export const MobileNav: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, user, logout } = useAuthStore();

  if (!isAuthenticated || !user) {
    return null; // Only show mobile bottom bar if user is authenticated
  }

  const dashboardPath = ROUTE_PATHS.DASHBOARD[user.role] || ROUTE_PATHS.HOME;

  const handleLogout = () => {
    logout();
    router.push(ROUTE_PATHS.LOGIN);
  };

  const navItems = [
    {
      label: 'Home',
      icon: <Home size={22} />,
      href: ROUTE_PATHS.HOME,
      active: pathname === ROUTE_PATHS.HOME,
    },
    {
      label: 'Dashboard',
      icon: <LayoutDashboard size={22} />,
      href: dashboardPath,
      active: pathname.startsWith('/dashboard'),
    },
    {
      label: 'Profile',
      icon: <UserIcon size={22} />,
      href: '#profile',
      active: pathname === '#profile',
    },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-t border-slate-200/80 shadow-2xl py-2 px-6 flex items-center justify-between pb-safe">
      {navItems.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl active:scale-95 transition-all ${
            item.active
              ? 'text-primary-blue font-bold'
              : 'text-slate-450 hover:text-slate-600'
          }`}
        >
          {item.icon}
          <span className="text-[10px] tracking-wide">{item.label}</span>
        </Link>
      ))}

      {/* Logout button in Mobile bottom nav */}
      <button
        onClick={handleLogout}
        className="flex flex-col items-center gap-1 p-2 rounded-xl active:scale-95 text-slate-450 active:text-red-600 transition-all cursor-pointer"
      >
        <LogOut size={22} />
        <span className="text-[10px] tracking-wide">Logout</span>
      </button>
    </div>
  );
};

export default MobileNav;
