'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { twMerge } from 'tailwind-merge';
import { 
  Menu, 
  Search, 
  ChevronDown, 
  User as UserIcon, 
  Settings, 
  HelpCircle, 
  LogOut
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';
import { useSearchStore } from '../../store/searchStore';
import { ROUTE_PATHS } from '../../constants';
import { NotificationBell } from '../notifications/notification-dropdown';
import { UserAvatarCard } from '../profile/user-avatar-card';
import { ThemeToggle } from '../layout/theme-toggle';
import { SearchDialog } from './search-dialog';

// --- SearchInput Component ---
export const SearchInput: React.FC = () => {
  const { setOpen } = useSearchStore();
  
  return (
    <button
      onClick={() => setOpen(true)}
      className="flex items-center justify-between w-full max-w-[180px] sm:max-w-xs pl-3 pr-2 py-1.5 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100/60 dark:hover:bg-slate-850/80 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 dark:text-slate-500 cursor-pointer transition-all duration-300 focus:outline-none select-none"
      title="Open search console (Cmd+K)"
    >
      <span className="flex items-center gap-2 text-2xs font-semibold">
        <Search size={13} className="text-slate-400 dark:text-slate-500" />
        Quick Search...
      </span>
      <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded-md border border-slate-205 dark:border-slate-800/80 bg-white dark:bg-slate-950 text-[9px] font-black text-slate-400">
        ⌘K
      </kbd>
    </button>
  );
};

// --- ProfileDropdown Component ---
export const ProfileDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleLogout = () => {
    logout();
    router.push(ROUTE_PATHS.LOGIN);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={twMerge(
          "flex items-center gap-1 p-1 pr-2 rounded-xl hover:bg-slate-105/80 border border-slate-200/50 dark:border-slate-800/80 transition-all focus:outline-none cursor-pointer",
          isOpen && "bg-slate-100/50 dark:bg-slate-900 border-slate-350 dark:border-slate-700"
        )}
      >
        <UserAvatarCard user={user} variant="compact" />
        <ChevronDown size={14} className="text-slate-400 shrink-0 ml-0.5" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.12, ease: 'easeOut' }}
            className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-150 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl p-2 z-55 overflow-hidden origin-top-right text-xs"
          >
            {/* Header */}
            <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1.5">
              <p className="font-extrabold text-slate-900 dark:text-white truncate tracking-tight">
                {user?.name}
              </p>
              <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 truncate mt-0.5">
                {user?.email}
              </p>
            </div>

            <Link
              href="/dashboard/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-950 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors font-bold"
            >
              <UserIcon size={14} className="text-slate-450" /> Profile Details
            </Link>
            <Link
              href="/dashboard/settings"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-950 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors font-bold"
            >
              <Settings size={14} className="text-slate-450" /> Settings
            </Link>
            <Link
              href="/dashboard/help"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-950 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors font-bold"
            >
              <HelpCircle size={14} className="text-slate-450" /> Help Center
            </Link>

            <div className="border-t border-slate-100 dark:border-slate-800 mt-1.5 pt-1.5">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-red-650 hover:bg-red-50/50 dark:hover:bg-red-950/20 hover:text-red-700 rounded-lg transition-colors font-extrabold text-left cursor-pointer focus:outline-none"
              >
                <LogOut size={14} /> Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- TopNavbar Component ---
export const TopNavbar: React.FC = () => {
  const pathname = usePathname();
  const { toggleSidebarCollapsed, toggleMobileMenu } = useUiStore();

  const getBreadcrumbs = () => {
    const parts = pathname.split('/').filter(Boolean);
    return parts.map((part, idx) => {
      const href = '/' + parts.slice(0, idx + 1).join('/');
      const label = part
        .replace('-', ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      return { label, href, isLast: idx === parts.length - 1 };
    });
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <>
      <header className="h-16 border-b border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6">
        {/* Sidebar Toggle & Breadcrumbs */}
        <div className="flex items-center gap-3">
          {/* Toggle button on Desktop */}
          <button
            onClick={toggleSidebarCollapsed}
            className="hidden md:flex p-2 rounded-xl hover:bg-slate-100/80 dark:hover:bg-slate-900 border border-slate-250/30 dark:border-slate-800/80 text-slate-650 dark:text-slate-350 transition-all duration-200 cursor-pointer focus:outline-none"
            aria-label="Collapse Sidebar"
          >
            <Menu size={18} />
          </button>

          {/* Toggle button on Mobile */}
          <button
            onClick={toggleMobileMenu}
            className="flex md:hidden p-2 rounded-xl hover:bg-slate-100/80 dark:hover:bg-slate-900 border border-slate-250/30 dark:border-slate-800/80 text-slate-650 dark:text-slate-350 transition-all duration-200 cursor-pointer focus:outline-none"
            aria-label="Toggle Mobile Menu"
          >
            <Menu size={18} />
          </button>

          {/* Breadcrumb Navigation */}
          <nav className="hidden sm:flex items-center gap-1.5 text-[11px] font-extrabold text-slate-400">
            <Link href="/" className="hover:text-primary-blue transition-colors">
              Home
            </Link>
            {breadcrumbs.map((crumb) => (
              <React.Fragment key={crumb.href}>
                <span className="text-slate-350 dark:text-slate-700">/</span>
                {crumb.isLast ? (
                  <span className="text-slate-800 dark:text-slate-100 font-extrabold">{crumb.label}</span>
                ) : (
                  <Link href={crumb.href} className="hover:text-primary-blue transition-colors">
                    {crumb.label}
                  </Link>
                )}
              </React.Fragment>
            ))}
          </nav>
        </div>

        {/* Right Controls Area */}
        <div className="flex items-center gap-3">
          {/* Search Input */}
          <div className="hidden md:block">
            <SearchInput />
          </div>

          {/* Theme Toggle Switcher */}
          <ThemeToggle />

          {/* Notification Bell Dropdown */}
          <NotificationBell />

          {/* User Profile Avatar with Dropdown */}
          <ProfileDropdown />
        </div>
      </header>

      {/* Global Search Dialog Modal */}
      <SearchDialog />
    </>
  );
};

export default TopNavbar;
