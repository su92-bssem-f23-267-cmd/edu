'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/navigation/sidebar';
import TopNavbar from '@/components/navigation/top-nav';
import BottomNavigation from '@/components/mobile/bottom-navigation';
import { ProtectedRoute } from '@/components/layout/route-guards';
import { useUiStore } from '@/store/uiStore';
import { motion } from 'framer-motion';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isSidebarCollapsed } = useUiStore();
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    
    // Check if the viewport is mobile to adjust left padding animation dynamically
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <div className="flex flex-1 relative">
          {/* Desktop Left Sidebar */}
          <Sidebar />

          {/* Core Content Area */}
          <div className="flex-grow flex flex-col min-h-screen w-full pb-24 md:pb-0">
            {/* Desktop / Tablet Top Navbar */}
            <TopNavbar />

            {/* Sub-view Viewport */}
            <main className="flex-grow p-4 md:p-8">
              {children}
            </main>
          </div>
        </div>

        {/* Mobile View Bottom Nav */}
        <BottomNavigation />
      </div>
    </ProtectedRoute>
  );
}


