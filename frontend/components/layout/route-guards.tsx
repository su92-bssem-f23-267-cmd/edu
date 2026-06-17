'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/authStore';
import { ROUTE_PATHS } from '../../constants';
import { UserRole } from '../../types';

interface GuardProps {
  children: React.ReactNode;
}

interface RoleGuardProps extends GuardProps {
  allowedRoles: UserRole[];
}

/**
 * PublicRoute: Redirects logged-in users to their role-specific dashboard.
 * Used for login, forgot-password, reset-password, and verify-otp.
 */
export const PublicRoute: React.FC<GuardProps> = ({ children }) => {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (mounted && isAuthenticated && user) {
      const dashboardPath = ROUTE_PATHS.DASHBOARD[user.role] || ROUTE_PATHS.HOME;
      router.push(dashboardPath);
    }
  }, [mounted, isAuthenticated, user, router]);

  if (!mounted || (isAuthenticated && user)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return <>{children}</>;
};

/**
 * ProtectedRoute: Redirects unauthenticated users to the login page.
 */
export const ProtectedRoute: React.FC<GuardProps> = ({ children }) => {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (mounted) {
      if (!isAuthenticated) {
        router.push(ROUTE_PATHS.LOGIN);
      } else if (user?.isFirstLogin) {
        router.push(ROUTE_PATHS.CHANGE_PASSWORD);
      }
    }
  }, [mounted, isAuthenticated, user, router]);

  if (!mounted || !isAuthenticated || user?.isFirstLogin) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return <>{children}</>;
};

/**
 * RoleRoute: Restricts access to users with specific roles.
 */
export const RoleRoute: React.FC<RoleGuardProps> = ({ children, allowedRoles }) => {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (mounted) {
      if (!isAuthenticated) {
        router.push(ROUTE_PATHS.LOGIN);
      } else if (user?.isFirstLogin) {
        router.push(ROUTE_PATHS.CHANGE_PASSWORD);
      } else if (user && !allowedRoles.includes(user.role)) {
        // Redirect to their default dashboard if role is unauthorized
        const fallbackPath = ROUTE_PATHS.DASHBOARD[user.role] || ROUTE_PATHS.HOME;
        router.push(fallbackPath);
      }
    }
  }, [mounted, isAuthenticated, user, allowedRoles, router]);

  if (!mounted || !isAuthenticated || !user || user.isFirstLogin || !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return <>{children}</>;
};
