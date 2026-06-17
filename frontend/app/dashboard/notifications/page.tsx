'use client';

import React from 'react';
import { useNotificationStore } from '@/store/notificationStore';
import { PageHeader } from '@/components/ui/page-header';
import { DashboardCard, EmptyState } from '@/components/dashboard/dashboard-card';
import { Check, Trash2, Search } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

export default function NotificationsCenter() {
  const {
    notifications,
    filterCategory,
    setFilterCategory,
    searchQuery,
    setSearchQuery,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotificationStore();

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  // Filter and Search logic
  const filteredNotifications = notifications.filter((notif) => {
    const matchesCategory = filterCategory === 'all' || notif.category === filterCategory;
    const matchesSearch =
      notif.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notif.message.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = [
    { value: 'all', label: 'All Alerts' },
    { value: 'general', label: 'General' },
    { value: 'exams', label: 'Exams' },
    { value: 'fees', label: 'Fees' },
    { value: 'holidays', label: 'Holidays' },
  ];

  const categoryColors = {
    general: 'bg-blue-100 text-blue-800',
    exams: 'bg-red-100 text-red-800',
    fees: 'bg-amber-100 text-amber-800',
    holidays: 'bg-emerald-100 text-emerald-800',
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Alert Notifications Center"
        description="Review announcements, fee warnings, calendar alerts, and exams scheduling."
        action={
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-1 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-750 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            <Check size={14} /> Mark all read
          </button>
        }
      />

      {/* Controls: Category Pills & Search Input */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 border border-slate-200/80 rounded-2xl">
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setFilterCategory(cat.value)}
              className={twMerge(
                'px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer',
                filterCategory === cat.value
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-50 text-slate-650 hover:bg-slate-100'
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <input
            type="text"
            placeholder="Search notifications..."
            value={searchQuery}
            onChange={handleSearch}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs outline-none focus:border-primary-blue bg-slate-50 focus:bg-white transition-all text-slate-900"
          />
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {filteredNotifications.length === 0 ? (
          <EmptyState message="No matching alerts or updates found." />
        ) : (
          filteredNotifications.map((notif) => (
            <DashboardCard
              key={notif.id}
              hoverScale={false}
              className={twMerge(
                'relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 hover:border-slate-300 transition-all border',
                !notif.isRead ? 'border-l-4 border-l-blue-600 bg-blue-50/5' : 'border-slate-200'
              )}
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className={twMerge('px-2 py-0.5 rounded-lg text-[9px] font-black uppercase border border-current/10', categoryColors[notif.category])}>
                    {notif.category}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400">
                    {new Date(notif.createdAt).toLocaleDateString()} at {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <h4 className={twMerge('text-sm font-extrabold text-slate-900', !notif.isRead && 'text-blue-900 font-black')}>
                  {notif.title}
                </h4>
                <p className="text-xs font-semibold text-slate-500 leading-relaxed max-w-2xl">
                  {notif.message}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 border-t border-slate-100 sm:border-0 pt-3 sm:pt-0 shrink-0">
                {!notif.isRead && (
                  <button
                    onClick={() => markAsRead(notif.id)}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 hover:text-primary-blue text-slate-500 transition-all cursor-pointer"
                    title="Mark as Read"
                  >
                    <Check size={14} />
                  </button>
                )}
                <button
                  onClick={() => deleteNotification(notif.id)}
                  className="p-2 rounded-xl border border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-150 text-slate-500 transition-all cursor-pointer"
                  title="Delete Alert"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </DashboardCard>
          ))
        )}
      </div>
    </div>
  );
}

