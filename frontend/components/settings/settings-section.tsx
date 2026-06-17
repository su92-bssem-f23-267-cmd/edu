import React from 'react';

interface SettingsSectionProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  title,
  description,
  children,
}) => {
  return (
    <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 md:p-8 space-y-5 shadow-sm">
      <div className="space-y-1">
        <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">{title}</h3>
        <p className="text-3xs text-slate-450 dark:text-slate-500 leading-normal">{description}</p>
      </div>

      <hr className="border-slate-100 dark:border-slate-800/80" />

      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
};

export default SettingsSection;
