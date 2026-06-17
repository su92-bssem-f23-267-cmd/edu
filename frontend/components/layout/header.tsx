'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, LogOut, GraduationCap, ChevronRight, User as UserIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { ROUTE_PATHS, NAV_LINKS } from '../../constants';
import { PrimaryButton, SecondaryButton } from '../ui/button';

export const Header: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, user, logout } = useAuthStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Scroll logic for sticky glass bar styling
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    router.push(ROUTE_PATHS.LOGIN);
    setIsMobileMenuOpen(false);
  };

  // Check if we are on authentication pages to hide primary landing header links
  const isAuthPage = [
    ROUTE_PATHS.LOGIN,
    ROUTE_PATHS.FORGOT_PASSWORD,
    ROUTE_PATHS.RESET_PASSWORD,
    ROUTE_PATHS.VERIFY_OTP,
  ].includes(pathname);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'py-4 glass-panel border-b border-slate-200/50'
          : 'py-6 bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-primary-blue text-white flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform duration-300">
            <GraduationCap size={24} />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-slate-900">
            Edu<span className="text-primary-blue">Pulse</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        {!isAuthPage && (
          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm font-semibold text-slate-600 hover:text-primary-blue transition-colors duration-200"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        {/* Auth CTA / User Section */}
        <div className="hidden md:flex items-center gap-4">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-4">
              <Link 
                href={ROUTE_PATHS.DASHBOARD[user.role] || ROUTE_PATHS.HOME}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-colors"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-8 h-8 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-primary-blue flex items-center justify-center">
                    <UserIcon size={16} />
                  </div>
                )}
                <div className="text-left leading-none">
                  <p className="text-xs font-bold text-slate-900">{user.name}</p>
                  <span className="text-[9px] font-extrabold text-primary-blue tracking-wider uppercase">
                    {user.role.replace('_', ' ')}
                  </span>
                </div>
              </Link>
              <button
                onClick={handleLogout}
                className="p-2.5 rounded-xl border border-slate-200 hover:bg-red-50 hover:text-red-600 text-slate-500 transition-colors cursor-pointer"
                title="Log Out"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href={ROUTE_PATHS.LOGIN}>
                <SecondaryButton className="px-5 py-2 text-sm w-auto shadow-none">
                  Log In
                </SecondaryButton>
              </Link>
              <Link href={ROUTE_PATHS.LOGIN}>
                <PrimaryButton className="px-5 py-2 text-sm w-auto">
                  Get Started
                </PrimaryButton>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-xl border border-slate-200 md:hidden hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer"
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden glass-panel border-b border-slate-250 absolute top-full left-0 right-0 overflow-hidden"
          >
            <div className="px-6 py-6 flex flex-col gap-5">
              {!isAuthPage && (
                <div className="flex flex-col gap-4">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.label}
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-base font-semibold text-slate-700 hover:text-primary-blue flex items-center justify-between border-b border-slate-100 pb-2"
                    >
                      {link.label}
                      <ChevronRight size={16} className="text-slate-400" />
                    </Link>
                  ))}
                </div>
              )}

              {/* Mobile CTA */}
              <div className="pt-2 border-t border-slate-100 flex flex-col gap-3">
                {isAuthenticated && user ? (
                  <>
                    <div className="flex items-center gap-3 px-1 py-2 mb-2">
                      {user.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          alt={user.name}
                          className="w-10 h-10 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-blue-100 text-primary-blue flex items-center justify-center">
                          <UserIcon size={20} />
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-bold text-slate-900">{user.name}</p>
                        <span className="text-[10px] font-bold text-primary-blue uppercase tracking-wider">
                          {user.role.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                    <Link
                      href={ROUTE_PATHS.DASHBOARD[user.role] || ROUTE_PATHS.HOME}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <PrimaryButton>Go to Dashboard</PrimaryButton>
                    </Link>
                    <SecondaryButton onClick={handleLogout} className="text-red-600 hover:bg-red-50 border-red-150">
                      <LogOut size={16} /> Log Out
                    </SecondaryButton>
                  </>
                ) : (
                  <>
                    <Link href={ROUTE_PATHS.LOGIN} onClick={() => setIsMobileMenuOpen(false)}>
                      <SecondaryButton>Log In</SecondaryButton>
                    </Link>
                    <Link href={ROUTE_PATHS.LOGIN} onClick={() => setIsMobileMenuOpen(false)}>
                      <PrimaryButton>Get Started</PrimaryButton>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
