import React from 'react';
import { Mail, Phone, BookOpen, MessageSquare } from 'lucide-react';

export const SupportCard: React.FC = () => {
  const channels = [
    { name: 'Email Helpdesk', contact: 'support@edupulse.com', desc: 'Average response: under 2 hours', icon: <Mail size={16} className="text-blue-500" /> },
    { name: 'Admin Hotline', contact: '+1 (555) 901-8392', desc: 'Working hours: 8:00 AM - 5:00 PM', icon: <Phone size={16} className="text-emerald-500" /> },
    { name: 'Quick Chat Help', contact: '@edupulse_support', desc: 'Telegram direct response bot', icon: <MessageSquare size={16} className="text-purple-500" /> },
  ];

  return (
    <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 md:p-8 space-y-5 shadow-sm">
      <div>
        <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <BookOpen size={16} className="text-primary-blue" />
          Contact Support Helpdesk
        </h3>
        <p className="text-3xs text-slate-450 dark:text-slate-500 mt-0.5">Reach out to our academic operations and tech support teams.</p>
      </div>

      <hr className="border-slate-100 dark:border-slate-800/80" />

      <div className="grid gap-4 sm:grid-cols-3">
        {channels.map((chan, idx) => (
          <div
            key={idx}
            className="p-4 border border-slate-100 dark:border-slate-800 rounded-2xl bg-white/40 dark:bg-slate-950/20 text-center space-y-3"
          >
            <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-100/60 dark:border-slate-800 flex items-center justify-center mx-auto shadow-2xs">
              {chan.icon}
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{chan.name}</h4>
              <p className="text-[11px] text-primary-blue dark:text-neon-blue font-bold mt-1.5 break-all select-all">{chan.contact}</p>
              <p className="text-[9px] text-slate-400 mt-2 leading-none">{chan.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SupportCard;
