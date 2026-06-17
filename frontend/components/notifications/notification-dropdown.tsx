'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { twMerge } from 'tailwind-merge';
import { 
  Bell, 
  Check, 
  Trash2, 
  Calendar, 
  CreditCard, 
  GraduationCap, 
  Info,
  Sparkles
} from 'lucide-react';
import { useNotificationStore } from '../../store/notificationStore';

// Simple helper to format ISO timestamps to relative time
const formatRelativeTime = (isoString: string): string => {
  try {
    const now = new Date();
    const date = new Date(isoString);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return 'Recently';
  }
};

export const NotificationBell: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const { 
    notifications, 
    markAsRead, 
    markAllAsRead, 
    deleteNotification,
    getUnreadCount 
  } = useNotificationStore();

  const unreadCount = getUnreadCount();
  const [activeTab, setActiveTab] = useState<'all' | 'exams' | 'fees' | 'holidays' | 'general'>('all');

  // Handle click outside to close dropdown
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

  const filteredNotifications = notifications.filter(notif => {
    if (activeTab === 'all') return true;
    if (activeTab === 'general') return notif.category === 'general';
    return notif.category === activeTab;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'exams':
        return <GraduationCap size={14} className="text-emerald-500" />;
      case 'fees':
        return <CreditCard size={14} className="text-blue-500" />;
      case 'holidays':
        return <Calendar size={14} className="text-amber-500" />;
      default:
        return <Info size={14} className="text-indigo-500" />;
    }
  };

  const getCategoryBg = (category: string) => {
    switch (category) {
      case 'exams':
        return 'bg-emerald-50 border-emerald-100';
      case 'fees':
        return 'bg-blue-50 border-blue-100';
      case 'holidays':
        return 'bg-amber-50 border-amber-100';
      default:
        return 'bg-indigo-50 border-indigo-100';
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={twMerge(
          "relative p-2 rounded-xl border border-slate-200 bg-white/80 hover:bg-slate-50 transition-all duration-300 text-slate-600 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-primary-blue/20",
          isOpen && "bg-slate-100 border-slate-300 text-slate-950"
        )}
        aria-label="Toggle notifications"
      >
        <Bell size={20} className={twMerge(unreadCount > 0 && "animate-wiggle")} />
        
        {/* Unread Count Badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white ring-2 ring-white shadow-sm">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
            <span className="relative">{unreadCount}</span>
          </span>
        )}
      </button>

      {/* Notifications Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl border border-slate-150 bg-white/95 backdrop-blur-md shadow-2xl p-4 z-55 overflow-hidden origin-top-right"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-1.5">
                <Sparkles size={14} className="text-primary-blue" />
                <h4 className="font-extrabold text-sm text-slate-900 tracking-tight">Notifications</h4>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-slate-100 text-slate-600">
                    {unreadCount} new
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-[10px] font-extrabold text-primary-blue hover:text-blue-700 transition-colors"
                >
                  Mark all as read
                </button>
              )}
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-1 py-2 border-b border-slate-100 overflow-x-auto no-scrollbar scroll-smooth">
              {(['all', 'exams', 'fees', 'holidays', 'general'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={twMerge(
                    "px-2.5 py-1 text-[10px] font-extrabold capitalize rounded-lg transition-all shrink-0",
                    activeTab === tab 
                      ? "bg-primary-blue text-white shadow-sm" 
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Notifications List */}
            <div className="max-h-[300px] overflow-y-auto py-1 divide-y divide-slate-100 no-scrollbar">
              {filteredNotifications.length > 0 ? (
                filteredNotifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={twMerge(
                      "flex gap-3 p-3 transition-all duration-200 hover:bg-slate-50/80 group",
                      !notif.isRead && "bg-blue-50/20 font-semibold"
                    )}
                  >
                    {/* Category Icon */}
                    <div className={twMerge(
                      "w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 mt-0.5 shadow-sm",
                      getCategoryBg(notif.category)
                    )}>
                      {getCategoryIcon(notif.category)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-1">
                        <p className={twMerge(
                          "text-xs text-slate-800 line-clamp-1 leading-snug",
                          !notif.isRead ? "font-bold" : "font-medium"
                        )}>
                          {notif.title}
                        </p>
                        <span className="text-[9px] text-slate-400 font-semibold shrink-0 whitespace-nowrap">
                          {formatRelativeTime(notif.createdAt)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5 font-medium leading-relaxed">
                        {notif.message}
                      </p>

                      {/* Action buttons (hover visible or mobile visible) */}
                      <div className="flex items-center gap-3 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {!notif.isRead && (
                          <button
                            onClick={() => markAsRead(notif.id)}
                            className="flex items-center gap-0.5 text-[9px] font-black text-emerald-600 hover:text-emerald-700"
                          >
                            <Check size={10} /> Mark read
                          </button>
                        )}
                        <button
                          onClick={() => deleteNotification(notif.id)}
                          className="flex items-center gap-0.5 text-[9px] font-black text-slate-400 hover:text-red-600"
                        >
                          <Trash2 size={10} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center px-4">
                  <Bell size={24} className="text-slate-300 mb-1.5" />
                  <p className="text-xs font-bold text-slate-800">All caught up!</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">No notifications in this category.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;
