import React from 'react';
import { useThemeStore } from '../../store/themeStore';
import { Sun, Moon, Monitor } from 'lucide-react';
import { motion } from 'framer-motion';

export const ThemeToggle: React.FC = () => {
  const { theme, setTheme } = useThemeStore();

  const options = [
    { value: 'light', icon: <Sun size={15} />, label: 'Light' },
    { value: 'dark', icon: <Moon size={15} />, label: 'Dark' },
    { value: 'system', icon: <Monitor size={15} />, label: 'System' },
  ] as const;

  return (
    <div className="flex items-center gap-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 p-0.5 rounded-xl">
      {options.map((opt) => {
        const isActive = theme === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => setTheme(opt.value)}
            className={`relative p-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 focus:outline-none transition-colors select-none cursor-pointer ${
              isActive
                ? 'text-primary-blue dark:text-neon-blue'
                : 'text-slate-400 hover:text-slate-650 dark:hover:text-slate-200'
            }`}
            title={`Switch to ${opt.label} theme`}
            aria-label={`Switch to ${opt.label} theme`}
          >
            {isActive && (
              <motion.span
                layoutId="activeTheme"
                className="absolute inset-0 bg-white dark:bg-slate-950 border border-slate-200/10 rounded-lg shadow-xs"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative z-10 shrink-0">{opt.icon}</span>
          </button>
        );
      })}
    </div>
  );
};

export default ThemeToggle;
