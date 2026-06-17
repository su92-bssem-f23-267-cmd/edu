'use client';

import React from 'react';
import { useSettingsStore } from '@/store/settingsStore';
import { useThemeStore } from '@/store/themeStore';
import { SettingsSection } from '@/components/settings/settings-section';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Globe, Clock, Calendar, Bell, Eye, EyeOff, Sliders } from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { settings, updateSettings } = useSettingsStore();
  const { theme, setTheme } = useThemeStore();

  const handleToggleNotification = (key: 'emailNotifications' | 'smsNotifications' | 'pushNotifications') => {
    updateSettings({ [key]: !settings[key] });
    toast.success('Notification preferences updated.');
  };

  const handleSelectChange = (key: string, val: string) => {
    updateSettings({ [key]: val });
    toast.success(`${key.charAt(0).toUpperCase() + key.slice(1)} preference saved.`);
  };

  const handleFontScaleChange = (scale: 100 | 110 | 120) => {
    updateSettings({ fontScaling: scale });
    toast.success(`Font scaling set to ${scale}%.`);
  };

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-3xl mx-auto">
      {/* Title Header */}
      <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Application Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Configure regional settings, alerts, visual presentation, and privacy.
        </p>
      </div>

      {/* General Settings */}
      <SettingsSection
        title="General & Localization"
        description="Select timezone offsets, date patterns, and language options."
      >
        <div className="grid gap-4 sm:grid-cols-3 text-xs">
          {/* Language */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block flex items-center gap-1.5">
              <Globe size={12} /> Language
            </label>
            <select
              value={settings.language}
              onChange={(e) => handleSelectChange('language', e.target.value)}
              className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <option value="English">English (United States)</option>
              <option value="Spanish">Español (España)</option>
              <option value="French">Français (France)</option>
              <option value="German">Deutsch (Deutschland)</option>
            </select>
          </div>

          {/* Timezone */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block flex items-center gap-1.5">
              <Clock size={12} /> Timezone
            </label>
            <select
              value={settings.timezone}
              onChange={(e) => handleSelectChange('timezone', e.target.value)}
              className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <option value="GMT+5:00">GMT+05:00 (Asia/Karachi)</option>
              <option value="UTC">UTC (Coordinated Universal Time)</option>
              <option value="EST">EST (Eastern Standard Time)</option>
              <option value="PST">PST (Pacific Standard Time)</option>
            </select>
          </div>

          {/* Date Format */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block flex items-center gap-1.5">
              <Calendar size={12} /> Date Format
            </label>
            <select
              value={settings.dateFormat}
              onChange={(e) => handleSelectChange('dateFormat', e.target.value)}
              className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <option value="YYYY-MM-DD">YYYY-MM-DD (2026-06-13)</option>
              <option value="DD/MM/YYYY">DD/MM/YYYY (13/06/2026)</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY (06/13/2026)</option>
            </select>
          </div>
        </div>
      </SettingsSection>

      {/* Notifications */}
      <SettingsSection
        title="Notification Preferences"
        description="Choose which delivery channels you want to receive notifications through."
      >
        <div className="space-y-3.5 text-xs font-semibold">
          {[
            { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive daily summary rosters, leave receipts, and invoices.' },
            { key: 'smsNotifications', label: 'SMS Text Notifications', desc: 'Get urgent announcements and class timing shift alerts directly on mobile.' },
            { key: 'pushNotifications', label: 'In-App Push Alerts', desc: 'Realtime bubble logs popping up on browser pages.' },
          ].map((item) => {
            const val = settings[item.key as 'emailNotifications' | 'smsNotifications' | 'pushNotifications'];
            return (
              <div key={item.key} className="flex items-center justify-between gap-4 p-3 border border-slate-100/50 dark:border-slate-800/80 rounded-2xl bg-slate-50/25 dark:bg-slate-950/25">
                <div className="space-y-1">
                  <h4 className="text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <Bell size={13} className="text-blue-500 shrink-0" />
                    {item.label}
                  </h4>
                  <p className="text-[10px] text-slate-450 dark:text-slate-400 font-medium leading-normal">{item.desc}</p>
                </div>
                
                <button
                  onClick={() => handleToggleNotification(item.key as any)}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 focus:outline-none ${
                    val ? 'bg-primary-blue' : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                    val ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>
            );
          })}
        </div>
      </SettingsSection>

      {/* Appearance Settings */}
      <SettingsSection
        title="Appearance & Accessibility"
        description="Configure dashboard theme profiles, font scaling parameters, and reduced motion toggles."
      >
        <div className="space-y-4 text-xs font-semibold">
          {/* Theme Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 border border-slate-100/50 dark:border-slate-800/80 rounded-2xl bg-slate-50/25 dark:bg-slate-950/25">
            <div className="space-y-1">
              <h4 className="text-slate-800 dark:text-slate-200">System Theme mode</h4>
              <p className="text-[10px] text-slate-450 dark:text-slate-400 font-medium leading-none">Toggle between Light, Dark, or System mode.</p>
            </div>
            <ThemeToggle />
          </div>

          {/* Font Scaling */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 border border-slate-100/50 dark:border-slate-800/80 rounded-2xl bg-slate-50/25 dark:bg-slate-950/25">
            <div className="space-y-1">
              <h4 className="text-slate-800 dark:text-slate-200">System Font Scaling</h4>
              <p className="text-[10px] text-slate-450 dark:text-slate-400 font-medium leading-none">Modify text sizes dynamically to align with WCAG standards.</p>
            </div>
            <div className="flex rounded-xl border border-slate-200 bg-white p-0.5 dark:border-slate-800 dark:bg-slate-950">
              {([100, 110, 120] as const).map((scale) => {
                const isSelected = settings.fontScaling === scale;
                return (
                  <button
                    key={scale}
                    onClick={() => handleFontScaleChange(scale)}
                    className={`py-1.5 px-3 rounded-lg text-2xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-primary-blue text-white shadow-xs'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
                    }`}
                  >
                    {scale}%
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reduced Motion */}
          <div className="flex items-center justify-between gap-4 p-3 border border-slate-100/50 dark:border-slate-800/80 rounded-2xl bg-slate-50/25 dark:bg-slate-950/25">
            <div className="space-y-1">
              <h4 className="text-slate-800 dark:text-slate-200">Reduced Motion preference</h4>
              <p className="text-[10px] text-slate-450 dark:text-slate-400 font-medium leading-normal">
                Minimize transition durations and layout slides for easier focus.
              </p>
            </div>
            
            <button
              onClick={() => {
                updateSettings({ reduceMotion: !settings.reduceMotion });
                toast.success('Reduced motion toggled.');
              }}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 focus:outline-none ${
                settings.reduceMotion ? 'bg-primary-blue' : 'bg-slate-200 dark:bg-slate-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                settings.reduceMotion ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>
        </div>
      </SettingsSection>

      {/* Privacy Settings */}
      <SettingsSection
        title="Privacy & Data Visibility"
        description="Control profile visibility criteria on class lists and status logs."
      >
        <div className="space-y-4 text-xs font-semibold">
          {/* Data Visibility */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 border border-slate-100/50 dark:border-slate-800/80 rounded-2xl bg-slate-50/25 dark:bg-slate-950/25">
            <div className="space-y-1">
              <h4 className="text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Sliders size={13} className="text-blue-500" />
                Profile Info Visibility
              </h4>
              <p className="text-[10px] text-slate-450 dark:text-slate-400 font-medium leading-none">Who can view your contact information in search queries?</p>
            </div>
            <select
              value={settings.dataVisibility}
              onChange={(e) => handleSelectChange('dataVisibility', e.target.value)}
              className="py-1.5 px-3 rounded-lg border border-slate-200 bg-white text-xs font-bold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <option value="Institutional">Institutional (Staff & cohort)</option>
              <option value="Private">Private (Admins only)</option>
              <option value="Public">Public (Directory searchable)</option>
            </select>
          </div>

          {/* Activity Status */}
          <div className="flex items-center justify-between gap-4 p-3 border border-slate-100/50 dark:border-slate-800/80 rounded-2xl bg-slate-50/25 dark:bg-slate-950/25">
            <div className="space-y-1">
              <h4 className="text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Eye size={13} className="text-emerald-500" />
                Active Attendance Status
              </h4>
              <p className="text-[10px] text-slate-450 dark:text-slate-400 font-medium leading-normal">
                Allow parents and classmates to view active online/offline login check marks.
              </p>
            </div>
            
            <button
              onClick={() => {
                updateSettings({ activityStatus: !settings.activityStatus });
                toast.success('Activity visibility toggled.');
              }}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 focus:outline-none ${
                settings.activityStatus ? 'bg-primary-blue' : 'bg-slate-200 dark:bg-slate-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                settings.activityStatus ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>
        </div>
      </SettingsSection>
    </div>
  );
}
