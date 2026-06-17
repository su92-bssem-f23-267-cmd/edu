import React from 'react';
import { Clock, LogIn, Lock, Settings, User } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export const ActivityTimeline: React.FC = () => {
  const { user } = useAuthStore();

  const MOCK_ACTIVITIES = [
    { id: 'act_1', action: 'Authorized Account Sign In', timestamp: 'Today, 09:12 PM', details: 'Sign in successful from Chrome on Windows 11 (IP: 192.168.1.15)', icon: <LogIn size={12} className="text-emerald-500" /> },
    { id: 'act_2', action: 'Changed General Notification Preferences', timestamp: 'Yesterday, 03:00 PM', details: 'Disabled SMS notification feeds, set Email notification to True', icon: <Settings size={12} className="text-blue-500" /> },
    { id: 'act_3', action: 'Terminated Active Device Session', timestamp: 'June 11, 2026, 11:20 AM', details: 'Session terminated on Apple iPhone 14 (IP: 192.168.1.205)', icon: <Lock size={12} className="text-rose-500" /> },
    { id: 'act_4', action: 'Modified Contact Address Details', timestamp: 'June 10, 2026, 02:40 PM', details: 'Updated street address to 456 Education Avenue, Science Wing', icon: <User size={12} className="text-purple-500" /> },
  ];

  return (
    <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 md:p-8 space-y-6">
      <div>
        <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Clock size={16} className="text-purple-500" />
          Recent Activity Timeline
        </h3>
        <p className="text-3xs text-slate-400 dark:text-slate-500 mt-0.5">Audit log of your account security actions.</p>
      </div>

      <hr className="border-slate-100 dark:border-slate-800/80" />

      <div className="relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100 dark:before:bg-slate-800">
        {MOCK_ACTIVITIES.map((act) => (
          <div key={act.id} className="relative text-xs">
            {/* Timeline Dot Indicator */}
            <span className="absolute -left-[24px] top-1 w-5 h-5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 flex items-center justify-center shadow-2xs">
              {act.icon}
            </span>
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h4 className="font-bold text-slate-800 dark:text-slate-200">{act.action}</h4>
                <span className="text-[10px] text-slate-400 dark:text-slate-500">{act.timestamp}</span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {act.details}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActivityTimeline;
