'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Plus, 
  CheckSquare, 
  UploadCloud, 
  Calendar, 
  Megaphone, 
  UserPlus, 
  DollarSign, 
  Award, 
  MessageSquare,
  BookOpen
} from 'lucide-react';
import { useUiStore } from '../../store/uiStore';
import { useAuthStore } from '../../store/authStore';
import { useDashboardStore } from '../../store/dashboardStore';
import { twMerge } from 'tailwind-merge';

interface QuickActionItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  color: string;
}

export const QuickActionMenu: React.FC = () => {
  const { isQuickActionMenuOpen, setQuickActionMenuOpen } = useUiStore();
  const { user } = useAuthStore();
  const { 
    markTeacherAttendance, 
    postAnnouncement, 
    addStudentMock, 
    payTuitionFee 
  } = useDashboardStore();

  if (!user) return null;

  const handleAction = (actionId: string) => {
    // Close the menu
    setQuickActionMenuOpen(false);

    // Dynamic responses using dashboardStore mock functions
    switch (actionId) {
      case 'admin_add_student': {
        const name = prompt("Enter Student's Full Name:");
        const email = name ? `${name.toLowerCase().replace(/\s+/g, '.')}@edupulse.edu` : '';
        if (name) {
          addStudentMock(name, email);
          alert(`Mock: Added Student "${name}" (${email}) successfully! Check activity logs.`);
        }
        break;
      }
      case 'admin_announcement':
      case 'teacher_announcement': {
        const msg = prompt("Enter announcement message to broadcast:");
        if (msg) {
          postAnnouncement(user.name, msg);
          alert(`Mock: Announcement published! Check activity logs.`);
        }
        break;
      }
      case 'teacher_attendance': {
        markTeacherAttendance('cls_1');
        alert(`Mock: marked class attendance roll for "Grade 11 Algebra"! Check activity logs.`);
        break;
      }
      case 'student_pay_fees':
      case 'parent_pay_fees': {
        payTuitionFee();
        alert("Mock: Tuition Fee for June 2026 has been marked as PAID!");
        break;
      }
      case 'teacher_upload': {
        alert("Mock: Class Syllabus Material uploaded successfully!");
        break;
      }
      case 'student_upload': {
        alert("Mock: Physics Assignment submitted successfully to the teacher!");
        break;
      }
      default:
        alert(`Mock action "${actionId}" triggered!`);
        break;
    }
  };

  // Define actions matching each role
  const roleActions: Record<string, QuickActionItem[]> = {
    ADMIN: [
      {
        id: 'admin_add_student',
        label: 'Onboard Student',
        icon: <UserPlus size={18} />,
        color: 'bg-blue-600 shadow-blue-500/20 text-white',
      },
      {
        id: 'admin_announcement',
        label: 'Post Campus Alert',
        icon: <Megaphone size={18} />,
        color: 'bg-purple-600 shadow-purple-500/20 text-white',
      },
      {
        id: 'admin_schedule',
        label: 'View Schedules',
        icon: <Calendar size={18} />,
        color: 'bg-emerald-600 shadow-emerald-500/20 text-white',
      },
    ],
    TEACHER: [
      {
        id: 'teacher_attendance',
        label: 'Mark Class Roll',
        icon: <CheckSquare size={18} />,
        color: 'bg-emerald-600 shadow-emerald-500/20 text-white',
      },
      {
        id: 'teacher_upload',
        label: 'Upload Material',
        icon: <UploadCloud size={18} />,
        color: 'bg-blue-600 shadow-blue-500/20 text-white',
      },
      {
        id: 'teacher_announcement',
        label: 'Post Batch Alert',
        icon: <Megaphone size={18} />,
        color: 'bg-purple-600 shadow-purple-500/20 text-white',
      },
    ],
    STUDENT: [
      {
        id: 'student_pay_fees',
        label: 'Pay Tuition Fees',
        icon: <DollarSign size={18} />,
        color: 'bg-emerald-600 shadow-emerald-500/20 text-white',
      },
      {
        id: 'student_upload',
        label: 'Upload Assignment',
        icon: <UploadCloud size={18} />,
        color: 'bg-blue-600 shadow-blue-500/20 text-white',
      },
      {
        id: 'student_resources',
        label: 'View Resources',
        icon: <BookOpen size={18} />,
        color: 'bg-indigo-600 shadow-indigo-500/20 text-white',
      },
    ],
    PARENT: [
      {
        id: 'parent_pay_fees',
        label: 'Quick Fee Payment',
        icon: <DollarSign size={18} />,
        color: 'bg-emerald-600 shadow-emerald-500/20 text-white',
      },
      {
        id: 'parent_grades',
        label: 'Academic Performance',
        icon: <Award size={18} />,
        color: 'bg-indigo-600 shadow-indigo-500/20 text-white',
      },
      {
        id: 'parent_contact',
        label: 'Contact Academy',
        icon: <MessageSquare size={18} />,
        color: 'bg-blue-600 shadow-blue-500/20 text-white',
      },
    ],
  };

  const actions = roleActions[user.role] || [];

  return (
    <AnimatePresence>
      {isQuickActionMenuOpen && (
        <>
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickActionMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-40 md:hidden"
          />

          {/* Menu Drawer */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 50 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="fixed bottom-24 left-4 right-4 z-50 md:hidden glass-panel bg-white/95 p-5 rounded-[28px] border border-slate-200 shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-black text-slate-450 uppercase tracking-widest block">
                  Actions Menu
                </span>
                <span className="text-xs font-bold text-slate-700 mt-0.5 block">
                  Quick Operations for {user.role}
                </span>
              </div>
              <button
                onClick={() => setQuickActionMenuOpen(false)}
                className="p-1.5 rounded-xl bg-slate-100/80 text-slate-500 hover:bg-slate-200 cursor-pointer focus:outline-none"
              >
                <X size={15} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {actions.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleAction(item.id)}
                  className="flex flex-col items-center gap-2.5 p-3 rounded-2xl bg-slate-50 hover:bg-slate-100/70 border border-slate-150/50 transition-all cursor-pointer focus:outline-none"
                >
                  <div className={twMerge('w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shrink-0', item.color)}>
                    {item.icon}
                  </div>
                  <span className="text-[10px] font-extrabold text-slate-650 text-center leading-tight">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// --- FloatingActionButton Component ---
interface FloatingActionButtonProps {
  onClick: () => void;
  isOpen: boolean;
}

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({ onClick, isOpen }) => {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="w-14 h-14 rounded-full bg-primary-blue hover:bg-blue-600 shadow-xl shadow-blue-500/30 flex items-center justify-center text-white border-4 border-slate-50/50 hover:border-slate-50 select-none z-50 cursor-pointer relative -top-3"
      aria-label="Toggle Quick Actions Menu"
    >
      <motion.div
        animate={{ rotate: isOpen ? 135 : 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <Plus size={28} />
      </motion.div>
    </motion.button>
  );
};
