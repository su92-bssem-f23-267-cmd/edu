'use client';

import React from 'react';
import { DashboardHeader, StatCard, SectionHeader } from '@/components/dashboard/dashboard-card';
import { AreaChart } from '@/components/charts/charts';
import { useParentStore } from '@/store/parentStore';
import { getChildMockStats, ChildrenGrid } from '@/components/parent/child-components';
import { Award, CreditCard, Activity, MessageCircle, DollarSign } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

export default function ParentDashboard() {
  const { selectedChild, childrenList, studentFees, payStudentFee } = useParentStore();

  if (!selectedChild) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-slate-200 rounded-3xl bg-white/50 min-h-[400px]">
        <h3 className="font-extrabold text-slate-700 text-sm">No Children Linked</h3>
        <p className="text-xs text-slate-450 mt-1 max-w-sm">
          There are no student accounts associated with your parent credentials. Please contact administration.
        </p>
      </div>
    );
  }

  // Fetch stats for active child
  const activeStats = getChildMockStats(selectedChild.id);
  const feeStatus = studentFees[selectedChild.id] || { 
    invoiceNumber: activeStats.invoiceNumber, 
    amount: activeStats.amount, 
    isPaid: activeStats.feesPaid 
  };

  const dashboardStats = [
    { 
      title: 'Child Class Rank', 
      value: activeStats.rank, 
      icon: <Award size={20} />, 
      description: 'Based on latest term grades', 
      trend: { value: 2.1, isPositive: true } 
    },
    { 
      title: 'Billing Status', 
      value: feeStatus.isPaid ? 'Settled' : 'Pending', 
      icon: <CreditCard size={20} />, 
      description: feeStatus.isPaid ? 'Invoice cleared successfully' : 'Invoice payment due soon' 
    },
    { 
      title: 'Child Attendance', 
      value: `${activeStats.attendance}%`, 
      icon: <Activity size={20} />, 
      description: `${activeStats.unexcusedCount} unexcused absence sessions logged` 
    },
    { 
      title: 'Teacher Comments', 
      value: `${activeStats.messagesCount} Messages`, 
      icon: <MessageCircle size={20} />, 
      description: 'Recent feedback notes available' 
    },
  ];

  const handlePayment = () => {
    payStudentFee(selectedChild.id);
    alert(`Mock invoice #${feeStatus.invoiceNumber} paid successfully for ${selectedChild.name}!`);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <DashboardHeader
        title="Parent Advisory Portal"
        description={`Supervisor oversight for student: ${selectedChild.name}`}
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardStats.map((stat) => (
          <StatCard 
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            description={stat.description}
            trend={stat.trend}
          />
        ))}
      </div>

      {/* "My Children" Section */}
      <div className="space-y-3">
        <h3 className="text-sm font-black text-slate-800 tracking-tight uppercase px-1">My Children</h3>
        <ChildrenGrid childrenList={childrenList} />
      </div>

      {/* Progress Chart & Fees Pay Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2">
        {/* Child progress charts */}
        <div className="lg:col-span-8 bg-white p-6 border border-slate-200/85 rounded-3xl shadow-sm">
          <SectionHeader 
            title={`${selectedChild.name} - Performance Index`} 
            subtitle="Cumulative average scores progress over semesters (Percentage)" 
          />
          <AreaChart 
            data={activeStats.performanceData} 
            xKey="month" 
            dataKeys={['performance']} 
            colors={['#2563EB']} 
          />
        </div>

        {/* Tuition payment portal actions card */}
        <div className="lg:col-span-4 bg-white p-6 border border-slate-200/85 rounded-3xl shadow-sm flex flex-col justify-between">
          <div>
            <SectionHeader title="Fee Payments Console" subtitle={`Manage fees for ${selectedChild.name}`} />
            <div className={twMerge(
              'p-5 rounded-2xl border flex flex-col items-center justify-center text-center gap-3 mt-4', 
              feeStatus.isPaid ? 'bg-emerald-50/20 border-emerald-100' : 'bg-amber-50/10 border-amber-100'
            )}>
              <div className={twMerge(
                'w-12 h-12 rounded-full flex items-center justify-center shadow-inner', 
                feeStatus.isPaid ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
              )}>
                <DollarSign size={24} />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-extrabold text-slate-800">
                  {feeStatus.isPaid ? 'June Billing Settled' : 'June Tuition Fees'}
                </h4>
                <p className="text-xs font-semibold text-slate-550">
                  {feeStatus.isPaid ? `Invoice reference #${feeStatus.invoiceNumber}` : `Invoice #${feeStatus.invoiceNumber} Amount: $${feeStatus.amount.toFixed(2)}`}
                </p>
              </div>

              {!feeStatus.isPaid && (
                <button
                  onClick={handlePayment}
                  className="w-full mt-2 py-2.5 bg-primary-blue hover:bg-blue-600 active:scale-95 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/20 cursor-pointer focus:outline-none"
                >
                  Pay Bill Now
                </button>
              )}
            </div>
          </div>

          <button className="w-full py-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100/80 text-slate-700 rounded-xl text-xs font-bold text-center mt-6 transition-all cursor-pointer focus:outline-none">
            View Past Receipts
          </button>
        </div>
      </div>
    </div>
  );
}



