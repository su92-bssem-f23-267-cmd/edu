'use client';

import React, { useState } from 'react';
import { FAQAccordion } from '@/components/help/faq-accordion';
import { SupportCard } from '@/components/help/support-card';
import { FAQItem } from '@/types/settings';
import { HelpCircle, ShieldAlert, ClipboardList, BookOpen, CreditCard, Bell } from 'lucide-react';

const MOCK_FAQS: FAQItem[] = [
  // Authentication
  { id: 'faq_auth_1', category: 'Authentication', question: 'How do I update my account profile details?', answer: 'Navigate to your Profile Details from the top-right user menu. Click "Edit Profile", make updates to your address, phone, gender, or birthdate, and click "Save Changes".' },
  { id: 'faq_auth_2', category: 'Authentication', question: 'How can I change my portal password?', answer: 'Go to your Profile Security console. Fill in the "Update Password" fields with your current and new password, then click update to save new credentials.' },
  
  // Attendance
  { id: 'faq_att_1', category: 'Attendance', question: 'How do parents request attendance leaves?', answer: 'Go to the Leave management section in the Parent dashboard, click "Submit Leave", specify the reason and date ranges for your child, and wait for admin approval.' },
  { id: 'faq_att_2', category: 'Attendance', question: 'Where can I see child turnout charts?', answer: 'Turnout rates are under the Attendance panel. Select your child from the directory to review visual radial presence charts and daily trends.' },

  // Exams
  { id: 'faq_ex_1', category: 'Exams', question: 'Where can students see upcoming exam schedules?', answer: 'Open the "My Exams" module in the student sidebar. It features a FullCalendar visual log detailing exact exam hours, paper titles, and room venues.' },
  { id: 'faq_ex_2', category: 'Exams', question: 'Can teachers update grades after draft submission?', answer: 'Yes. While marks remain saved as "Drafts", teachers can edit scores. Once the roster is submitted, it locks and requires Admin access to overwrite.' },

  // Fees
  { id: 'faq_fee_1', category: 'Fees', question: 'How do parents pay tuition fees?', answer: 'Click the Fees & Invoices panel in your dashboard. You can view pending invoices, check past transaction logs, and generate print-friendly billing statements.' },

  // Notifications
  { id: 'faq_not_1', category: 'Notifications', question: 'How do I customize alerts preferences?', answer: 'Go to the Application Settings tab from the top navigation. Under the Notifications section, toggle selectors for Emails, Push popups, or SMS messages.' },
];

export default function HelpCenterPage() {
  const [activeCategory, setActiveCategory] = useState<FAQItem['category']>('Authentication');

  const categories: { label: FAQItem['category']; icon: React.ReactNode }[] = [
    { label: 'Authentication', icon: <ShieldAlert size={13} /> },
    { label: 'Attendance', icon: <ClipboardList size={13} /> },
    { label: 'Exams', icon: <BookOpen size={13} /> },
    { label: 'Fees', icon: <CreditCard size={13} /> },
    { label: 'Notifications', icon: <Bell size={13} /> },
  ];

  const filteredFAQs = MOCK_FAQS.filter((faq) => faq.category === activeCategory);

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-4xl mx-auto">
      {/* Title Header */}
      <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Help Center & FAQs
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Find user guides, quick tutorials, contact support channels, and common queries.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        {/* Categories Selector Sidebar */}
        <div className="space-y-2">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1 select-none">
            FAQ Categories
          </span>
          <div className="flex flex-row md:flex-col overflow-x-auto gap-1 border-b md:border-b-0 pb-2 md:pb-0">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.label;
              return (
                <button
                  key={cat.label}
                  onClick={() => setActiveCategory(cat.label)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all focus:outline-none whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-primary-blue text-white shadow-md shadow-blue-500/10'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-900/60'
                  }`}
                >
                  <span className="shrink-0">{cat.icon}</span>
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* FAQs list accordion (right 3 cols) */}
        <div className="md:col-span-3 space-y-6">
          <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 space-y-5">
            <div>
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">
                Frequently Asked: {activeCategory}
              </h3>
              <p className="text-3xs text-slate-450 dark:text-slate-500 mt-0.5">Accordion answers to common portal operations questions.</p>
            </div>
            
            <hr className="border-slate-100 dark:border-slate-800/80" />
            
            <FAQAccordion items={filteredFAQs} />
          </div>

          <SupportCard />
        </div>
      </div>
    </div>
  );
}
