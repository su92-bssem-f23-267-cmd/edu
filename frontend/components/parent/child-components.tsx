'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Student } from '../../types/academic';
import { useParentStore } from '../../store/parentStore';
import { useClassStore } from '../../store/classStore';
import { 
  User, 
  Calendar, 
  Award, 
  DollarSign, 
  Clock, 
  CheckCircle,
  FileText,
  AlertTriangle,
  ChevronDown,
  Check,
  ArrowRight
} from 'lucide-react';
import { twMerge } from 'tailwind-merge';

// Helper to determine mock parameters per child
export const getChildMockStats = (childId: string) => {
  switch (childId) {
    case 'usr_4': // Emily Watson
      return {
        attendance: 98.2,
        gradeAverage: 'A- (89%)',
        rank: '4th of 32',
        feesPaid: false,
        invoiceNumber: 'INV-001',
        amount: 350.00,
        unpaidCount: 1,
        examsCount: 2,
        unexcusedCount: 0,
        messagesCount: 3,
        performanceData: [
          { month: 'Jan', performance: 85 },
          { month: 'Feb', performance: 88 },
          { month: 'Mar', performance: 87 },
          { month: 'Apr', performance: 91 },
          { month: 'May', performance: 89 },
          { month: 'Jun', performance: 92 },
        ]
      };
    case 'student_3': // Jimmy Watson
      return {
        attendance: 94.6,
        gradeAverage: 'B+ (84%)',
        rank: '12th of 28',
        feesPaid: true,
        invoiceNumber: 'INV-002',
        amount: 250.00,
        unpaidCount: 0,
        examsCount: 1,
        unexcusedCount: 1,
        messagesCount: 1,
        performanceData: [
          { month: 'Jan', performance: 78 },
          { month: 'Feb', performance: 80 },
          { month: 'Mar', performance: 82 },
          { month: 'Apr', performance: 81 },
          { month: 'May', performance: 85 },
          { month: 'Jun', performance: 84 },
        ]
      };
    case 'student_4': // Alice Watson
      return {
        attendance: 91.3,
        gradeAverage: 'A (93%)',
        rank: '2nd of 28',
        feesPaid: false,
        invoiceNumber: 'INV-003',
        amount: 300.00,
        unpaidCount: 1,
        examsCount: 3,
        unexcusedCount: 0,
        messagesCount: 2,
        performanceData: [
          { month: 'Jan', performance: 90 },
          { month: 'Feb', performance: 91 },
          { month: 'Mar', performance: 93 },
          { month: 'Apr', performance: 92 },
          { month: 'May', performance: 95 },
          { month: 'Jun', performance: 93 },
        ]
      };
    case 'student_2': // Arthur Vance
      return {
        attendance: 96.5,
        gradeAverage: 'B (81%)',
        rank: '15th of 30',
        feesPaid: false,
        invoiceNumber: 'INV-004',
        amount: 400.00,
        unpaidCount: 1,
        examsCount: 2,
        unexcusedCount: 0,
        messagesCount: 0,
        performanceData: [
          { month: 'Jan', performance: 80 },
          { month: 'Feb', performance: 82 },
          { month: 'Mar', performance: 79 },
          { month: 'Apr', performance: 83 },
          { month: 'May', performance: 81 },
          { month: 'Jun', performance: 81 },
        ]
      };
    case 'student_5': // Tommy Smith
      return {
        attendance: 92.1,
        gradeAverage: 'C+ (76%)',
        rank: '22nd of 32',
        feesPaid: false,
        invoiceNumber: 'INV-005',
        amount: 380.00,
        unpaidCount: 1,
        examsCount: 1,
        unexcusedCount: 2,
        messagesCount: 4,
        performanceData: [
          { month: 'Jan', performance: 70 },
          { month: 'Feb', performance: 72 },
          { month: 'Mar', performance: 75 },
          { month: 'Apr', performance: 73 },
          { month: 'May', performance: 78 },
          { month: 'Jun', performance: 76 },
        ]
      };
    case 'student_6': // Fatima Smith
      return {
        attendance: 97.8,
        gradeAverage: 'A- (88%)',
        rank: '6th of 28',
        feesPaid: true,
        invoiceNumber: 'INV-006',
        amount: 290.00,
        unpaidCount: 0,
        examsCount: 2,
        unexcusedCount: 0,
        messagesCount: 1,
        performanceData: [
          { month: 'Jan', performance: 82 },
          { month: 'Feb', performance: 84 },
          { month: 'Mar', performance: 86 },
          { month: 'Apr', performance: 85 },
          { month: 'May', performance: 89 },
          { month: 'Jun', performance: 88 },
        ]
      };
    default:
      return {
        attendance: 95.0,
        gradeAverage: 'B (80%)',
        rank: '10th of 30',
        feesPaid: true,
        invoiceNumber: 'INV-000',
        amount: 300.00,
        unpaidCount: 0,
        examsCount: 0,
        unexcusedCount: 0,
        messagesCount: 0,
        performanceData: [
          { month: 'Jan', performance: 80 },
          { month: 'Feb', performance: 80 },
          { month: 'Mar', performance: 80 },
          { month: 'Apr', performance: 80 },
          { month: 'May', performance: 80 },
          { month: 'Jun', performance: 80 },
        ]
      };
  }
};

interface ChildCardProps {
  child: Student;
  onSelect?: () => void;
}

export const ChildCard: React.FC<ChildCardProps> = ({ child, onSelect }) => {
  const router = useRouter();
  const { classes } = useClassStore();
  const { studentFees } = useParentStore();

  const childClass = classes.find(c => c.id === child.classId);
  const stats = getChildMockStats(child.id);
  const feeStatus = studentFees[child.id] || { isPaid: stats.feesPaid, amount: stats.amount };

  return (
    <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm hover:shadow-md transition-shadow space-y-4 flex flex-col justify-between">
      <div className="space-y-3">
        {/* Child Avatar & Name */}
        <div className="flex items-center gap-3">
          {child.profilePicture ? (
            <img 
              src={child.profilePicture} 
              alt={child.name} 
              className="w-12 h-12 rounded-2xl object-cover border border-slate-200/50 shadow-inner shrink-0" 
            />
          ) : (
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-primary-blue flex items-center justify-center font-black text-sm border border-blue-100 shrink-0">
              {child.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
            </div>
          )}
          <div className="min-w-0">
            <h4 className="text-xs font-black text-slate-900 truncate leading-snug">{child.name}</h4>
            <span className="text-[10px] text-slate-450 block font-bold mt-0.5">
              Class {childClass ? `${childClass.name} (${childClass.section})` : 'Unassigned'} • Roll: {child.rollNumber}
            </span>
          </div>
        </div>

        {/* Stats indicators */}
        <div className="grid grid-cols-3 gap-2 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100 text-center">
          <div>
            <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-wider block">Attendance</span>
            <span className="text-xs font-black text-slate-800 block mt-0.5">{stats.attendance}%</span>
          </div>
          <div>
            <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-wider block">Avg Grade</span>
            <span className="text-xs font-black text-slate-800 block mt-0.5">{stats.gradeAverage.split(' ')[0]}</span>
          </div>
          <div>
            <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-wider block">Tuition</span>
            <span className={twMerge(
              "text-[9px] font-black uppercase inline-block mt-1.5 px-1.5 py-0.2 rounded",
              feeStatus.isPaid 
                ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                : "bg-amber-50 text-amber-700 border border-amber-100"
            )}>
              {feeStatus.isPaid ? 'Settled' : 'Pending'}
            </span>
          </div>
        </div>
      </div>

      {/* Action shortcuts */}
      <div className="pt-3 border-t border-slate-100 space-y-2">
        <div className="grid grid-cols-2 gap-2 text-center text-[10px] font-black">
          <button 
            onClick={() => {
              if (onSelect) onSelect();
              router.push('/dashboard/parent/attendance');
            }}
            className="py-1.5 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-700 border border-slate-200 transition-colors cursor-pointer"
          >
            Attendance
          </button>
          <button 
            onClick={() => {
              if (onSelect) onSelect();
              router.push('/dashboard/parent/results');
            }}
            className="py-1.5 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-700 border border-slate-200 transition-colors cursor-pointer"
          >
            Results
          </button>
          <button 
            onClick={() => {
              if (onSelect) onSelect();
              router.push('/dashboard/parent/timetable');
            }}
            className="py-1.5 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-700 border border-slate-200 transition-colors cursor-pointer"
          >
            Timetable
          </button>
          <button 
            onClick={() => {
              if (onSelect) onSelect();
              router.push('/dashboard/parent');
            }}
            className="py-1.5 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-700 border border-slate-200 transition-colors cursor-pointer"
          >
            Fees Info
          </button>
        </div>
      </div>
    </div>
  );
};

export const ChildrenGrid: React.FC<{ childrenList: Student[] }> = ({ childrenList }) => {
  const { setSelectedChild } = useParentStore();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {childrenList.map((child) => (
        <ChildCard 
          key={child.id} 
          child={child} 
          onSelect={() => setSelectedChild(child)} 
        />
      ))}
    </div>
  );
};

export const ChildSwitcher: React.FC = () => {
  const { childrenList, selectedChild, setSelectedChild } = useParentStore();
  const { classes } = useClassStore();
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (childrenList.length <= 1) {
    return null; // Don't show switcher if there is only 1 child
  }

  return (
    <div className="space-y-3">
      {/* Desktop Dropdown view */}
      <div className="hidden md:block relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-3.5 px-4.5 py-2.5 bg-white border border-slate-200 rounded-2xl shadow-sm text-slate-700 hover:bg-slate-50 active:scale-98 transition-all font-semibold text-xs cursor-pointer focus:outline-none"
        >
          {selectedChild?.profilePicture ? (
            <img 
              src={selectedChild.profilePicture} 
              alt={selectedChild.name} 
              className="w-6 h-6 rounded-lg object-cover border border-slate-150 shrink-0" 
            />
          ) : (
            <div className="w-6 h-6 rounded-lg bg-blue-50 text-primary-blue flex items-center justify-center font-bold text-[10px] shrink-0">
              {selectedChild?.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
            </div>
          )}
          <div className="text-left min-w-[120px] max-w-[180px]">
            <span className="block text-[11px] font-black text-slate-900 truncate leading-none">
              {selectedChild?.name}
            </span>
            <span className="block text-[8.5px] text-slate-400 font-extrabold mt-0.5">
              Active Dashboard Student
            </span>
          </div>
          <ChevronDown size={14} className={twMerge("text-slate-400 shrink-0 transition-transform duration-200", isOpen && "transform rotate-180")} />
        </button>

        {isOpen && (
          <div className="absolute left-0 mt-2 z-50 w-64 bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl shadow-xl overflow-hidden py-1.5 animate-fade-in">
            <div className="px-3.5 py-1 border-b border-slate-100 text-[9px] font-extrabold text-slate-400 uppercase tracking-widest mb-1">
              Toggle Student Workspace
            </div>
            {childrenList.map((child) => {
              const isActive = selectedChild?.id === child.id;
              const childClass = classes.find(c => c.id === child.classId);
              return (
                <button
                  key={child.id}
                  onClick={() => {
                    setSelectedChild(child);
                    setIsOpen(false);
                  }}
                  className={twMerge(
                    "w-full text-left px-3.5 py-2.5 hover:bg-slate-50 flex items-center justify-between transition-colors font-semibold text-xs text-slate-705 cursor-pointer focus:outline-none",
                    isActive && "bg-blue-50/20 text-blue-700"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {child.profilePicture ? (
                      <img src={child.profilePicture} alt={child.name} className="w-7 h-7 rounded-lg object-cover shrink-0" />
                    ) : (
                      <div className="w-7 h-7 rounded-lg bg-blue-50 text-primary-blue flex items-center justify-center font-bold text-[10px] shrink-0">
                        {child.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="block font-bold truncate text-slate-900">{child.name}</span>
                      <span className="block text-[8px] text-slate-450 mt-0.5">
                        Class {childClass ? `${childClass.name}-${childClass.section}` : 'Unassigned'}
                      </span>
                    </div>
                  </div>
                  {isActive && <Check size={14} className="text-primary-blue shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Mobile Horizontal scroll swipeable selection cards view */}
      <div className="md:hidden">
        <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block mb-2 px-1">
          Select Active Student Context
        </span>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none snap-x">
          {childrenList.map((child) => {
            const isActive = selectedChild?.id === child.id;
            const childClass = classes.find(c => c.id === child.classId);
            return (
              <div
                key={child.id}
                onClick={() => setSelectedChild(child)}
                className={twMerge(
                  "flex items-center gap-2.5 p-3 rounded-2xl border transition-all cursor-pointer snap-start min-w-[180px] shrink-0 select-none",
                  isActive 
                    ? "bg-blue-50/30 border-primary-blue ring-2 ring-primary-blue/5 text-blue-900" 
                    : "bg-white border-slate-200 text-slate-700"
                )}
              >
                {child.profilePicture ? (
                  <img src={child.profilePicture} alt={child.name} className="w-8 h-8 rounded-lg object-cover shrink-0" />
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-primary-blue flex items-center justify-center font-black text-[10px] shrink-0">
                    {child.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                  </div>
                )}
                <div className="min-w-0 leading-none">
                  <span className="font-bold block truncate text-xs text-slate-900">{child.name}</span>
                  <span className="text-[9px] text-slate-450 block mt-1 font-medium">
                    Class {childClass ? `${childClass.name}-${childClass.section}` : '—'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Sub-widgets components
export const ChildAttendanceCard: React.FC<{ student: Student }> = ({ student }) => {
  const stats = getChildMockStats(student.id);

  return (
    <div className="p-5 bg-white border border-slate-200 rounded-3xl space-y-4">
      <div className="flex justify-between items-start border-b border-slate-100 pb-3">
        <div>
          <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-wider block">Overview Widget</span>
          <h4 className="text-xs font-black text-slate-800 mt-0.5">Class Presence Ratio</h4>
        </div>
        <span className="text-lg font-black text-slate-950">{stats.attendance}%</span>
      </div>

      <div className="space-y-1.5 text-[10px] text-slate-500 font-semibold">
        <div className="flex justify-between">
          <span>Unexcused Absences</span>
          <span className="text-slate-900 font-bold">{stats.unexcusedCount} Session(s)</span>
        </div>
        <div className="flex justify-between">
          <span>Syllabus Lectures</span>
          <span className="text-slate-900 font-bold">44 slots logged</span>
        </div>
      </div>
    </div>
  );
};

export const ChildResultCard: React.FC<{ student: Student }> = ({ student }) => {
  const stats = getChildMockStats(student.id);

  return (
    <div className="p-5 bg-white border border-slate-200 rounded-3xl space-y-4">
      <div className="flex justify-between items-start border-b border-slate-100 pb-3">
        <div>
          <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-wider block">Overview Widget</span>
          <h4 className="text-xs font-black text-slate-800 mt-0.5">Average Performance</h4>
        </div>
        <span className="text-lg font-black text-slate-950">{stats.gradeAverage.split(' ')[0]}</span>
      </div>

      <div className="space-y-1.5 text-[10px] text-slate-500 font-semibold">
        <div className="flex justify-between">
          <span>Latest Term Average</span>
          <span className="text-slate-900 font-bold">{stats.gradeAverage.split(' ')[1]?.replace(/[()]/g, '') || '—'}</span>
        </div>
        <div className="flex justify-between">
          <span>Rank Index</span>
          <span className="text-slate-900 font-bold">{stats.rank}</span>
        </div>
      </div>
    </div>
  );
};

export const ChildFeeCard: React.FC<{ student: Student }> = ({ student }) => {
  const { studentFees, payStudentFee } = useParentStore();
  const stats = getChildMockStats(student.id);
  const feeStatus = studentFees[student.id] || { invoiceNumber: stats.invoiceNumber, amount: stats.amount, isPaid: stats.feesPaid, dueDate: '2026-06-20' };

  const handlePay = () => {
    payStudentFee(student.id);
  };

  return (
    <div className="p-5 bg-white border border-slate-200 rounded-3xl space-y-4 flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start border-b border-slate-100 pb-3">
          <div>
            <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-wider block">Overview Widget</span>
            <h4 className="text-xs font-black text-slate-800 mt-0.5">Tuition Invoice</h4>
          </div>
          <span className={twMerge(
            "text-[9px] font-black uppercase px-2 py-0.5 rounded-lg border",
            feeStatus.isPaid 
              ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
              : "bg-amber-50 text-amber-700 border-amber-100"
          )}>
            {feeStatus.isPaid ? 'Paid' : 'Pending'}
          </span>
        </div>

        <div className="space-y-1.5 text-[10px] text-slate-500 font-semibold mt-3">
          <div className="flex justify-between">
            <span>Invoice No</span>
            <span className="text-slate-900 font-bold">#{feeStatus.invoiceNumber}</span>
          </div>
          <div className="flex justify-between">
            <span>Amount Due</span>
            <span className="text-slate-950 font-black">${feeStatus.amount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Due Date</span>
            <span>June 20, 2026</span>
          </div>
        </div>
      </div>

      {!feeStatus.isPaid && (
        <button
          onClick={handlePay}
          className="w-full mt-3 py-2 bg-primary-blue hover:bg-blue-600 text-white rounded-xl text-[10px] font-black shadow-md shadow-blue-500/10 cursor-pointer focus:outline-none"
        >
          Pay Invoice Online
        </button>
      )}
    </div>
  );
};
