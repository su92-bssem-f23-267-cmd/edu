import React from 'react';

export interface MenuItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

export interface BottomNavItem {
  label: string;
  icon: React.ReactNode;
  href: string;
  active: boolean;
}

export interface BreadcrumbCrumb {
  label: string;
  href: string;
  isLast: boolean;
}
