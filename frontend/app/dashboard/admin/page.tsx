'use client';

import React, { useEffect } from 'react';
import { ProtectedRoute, RoleRoute } from '@/components/layout/route-guards';
import { DashboardHeader, StatCard, SectionHeader } from '@/components/dashboard/dashboard-card';
import { BarChart } from '@/components/charts/charts';
import CalendarCard from '@/components/calendar/calendar-card';
import { useAuthStore } from '@/store/authStore';
import { useDashboardStore } from '@/store/dashboardStore';
import { Users, GraduationCap, DollarSign, Calendar } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const { dashboardStats, financeSummary, fetchDashboardStats } = useDashboardStore();

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  const stats = [
    { 
      title: 'Total Students', 
      value: String(dashboardStats?.counts?.students ?? 0), 
      icon: <Users size={20} />, 
      description: 'Registered student profiles',
    },
    { 
      title: 'Teaching Faculty', 
      value: String(dashboardStats?.counts?.teachers ?? 0), 
      icon: <GraduationCap size={20} />, 
      description: 'Active academic instructors' 
    },
    { 
      title: 'Monthly Fees', 
      value: `$${(dashboardStats?.financials?.totalCollected ?? 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`, 
      icon: <DollarSign size={20} />, 
      description: `Outstanding: $${(dashboardStats?.financials?.totalOutstanding ?? 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`, 
    },
    { 
      title: 'Class Cohorts', 
      value: String(dashboardStats?.counts?.classes ?? 0), 
      icon: <Calendar size={20} />, 
      description: 'Active teaching batches' 
    },
  ];

  const chartData = financeSummary ? [
    { status: 'Paid', amount: financeSummary.PAID?.total ?? 0 },
    { status: 'Partially Paid', amount: financeSummary.PARTIALLY_PAID?.total ?? 0 },
    { status: 'Unpaid', amount: financeSummary.UNPAID?.total ?? 0 },
    { status: 'Overdue', amount: financeSummary.OVERDUE?.total ?? 0 },
  ] : [
    { status: 'Paid', amount: 0 },
    { status: 'Partially Paid', amount: 0 },
    { status: 'Unpaid', amount: 0 },
    { status: 'Overdue', amount: 0 },
  ];

  return (
    <ProtectedRoute>
      <RoleRoute allowedRoles={['ADMIN']}>
        <div className="space-y-8 animate-fade-in">
          <DashboardHeader
            title="Admin Dashboard"
            description={`Logged in as Campus Operations Manager: ${user?.name}`}
          />

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <StatCard 
                key={stat.title}
                title={stat.title}
                value={stat.value}
                icon={stat.icon}
                description={stat.description}
              />
            ))}
          </div>

          {/* Billing charts & Upcoming Exams */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Fees Collection comparison chart */}
            <div className="lg:col-span-7 bg-white p-6 border border-slate-200/85 rounded-3xl shadow-sm">
              <SectionHeader title="Tuition Revenue Ledger" subtitle="Total invoiced amounts by billing status (USD)" />
              <BarChart data={chartData} xKey="status" dataKeys={['amount']} colors={['#2563EB']} />
            </div>

            {/* Upcoming exams list */}
            <div className="lg:col-span-5 bg-white p-6 border border-slate-200/85 rounded-3xl shadow-sm flex flex-col justify-between">
              <div>
                <SectionHeader title="Upcoming Exam Blocks" subtitle="Exams scheduled this week" />
                <CalendarCard limit={3} />
              </div>

              <button
                onClick={() => window.location.href = '/dashboard/calendar'}
                className="w-full py-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100/80 text-slate-700 rounded-xl text-xs font-bold text-center mt-6 transition-all cursor-pointer focus:outline-none"
              >
                View Full School Calendar
              </button>
            </div>
          </div>
        </div>
      </RoleRoute>
    </ProtectedRoute>
  );
}


