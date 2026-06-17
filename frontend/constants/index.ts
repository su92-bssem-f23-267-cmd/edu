import { UserRole } from '../types';

export const USER_ROLES: { [key in UserRole]: UserRole } = {
  ADMIN: 'ADMIN',
  TEACHER: 'TEACHER',
  STUDENT: 'STUDENT',
  PARENT: 'PARENT',
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'inst_auth_token',
  REFRESH_TOKEN: 'inst_refresh_token',
  USER_ROLE: 'inst_user_role',
  AUTH_STORE: 'inst_auth_store',
};

export const ROUTE_PATHS = {
  HOME: '/',
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_OTP: '/verify-otp',
  CHANGE_PASSWORD: '/change-password',
  
  // Dashboard routes per role (placeholders for phase 2 navigation)
  DASHBOARD: {
    ADMIN: '/dashboard/admin',
    TEACHER: '/dashboard/teacher',
    STUDENT: '/dashboard/student',
    PARENT: '/dashboard/parent',
  },
};

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Features', href: '#features' },
  { label: 'Why Choose Us', href: '#why-us' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'Contact', href: '#contact' },
];
