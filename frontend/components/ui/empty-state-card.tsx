import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/button';
import { Bell, Search, Award, CheckSquare, MessageSquare, CreditCard, HelpCircle } from 'lucide-react';

interface EmptyStateCardProps {
  type: 'notifications' | 'search' | 'results' | 'attendance' | 'messages' | 'fees' | 'general';
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyStateCard: React.FC<EmptyStateCardProps> = ({
  type,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  const getIcon = () => {
    const iconSize = 40;
    const baseClass = "text-primary-blue dark:text-neon-blue shrink-0";
    
    switch (type) {
      case 'notifications':
        return (
          <motion.div
            animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
            transition={{ repeat: Infinity, duration: 2.5, repeatDelay: 3 }}
          >
            <Bell size={iconSize} className={baseClass} />
          </motion.div>
        );
      case 'search':
        return (
          <motion.div
            animate={{ x: [0, 4, -4, 4, 0], y: [0, -4, 4, -4, 0] }}
            transition={{ repeat: Infinity, duration: 4, repeatDelay: 2 }}
          >
            <Search size={iconSize} className={baseClass} />
          </motion.div>
        );
      case 'results':
        return (
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 3, repeatDelay: 2 }}
          >
            <Award size={iconSize} className={baseClass} />
          </motion.div>
        );
      case 'attendance':
        return (
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 2.5, repeatDelay: 2.5 }}
          >
            <CheckSquare size={iconSize} className={baseClass} />
          </motion.div>
        );
      case 'messages':
        return (
          <motion.div
            animate={{ scale: [1, 1.05, 1], rotate: [0, 2, -2, 0] }}
            transition={{ repeat: Infinity, duration: 3.5, repeatDelay: 2 }}
          >
            <MessageSquare size={iconSize} className={baseClass} />
          </motion.div>
        );
      case 'fees':
        return (
          <motion.div
            animate={{ y: [0, -3, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <CreditCard size={iconSize} className={baseClass} />
          </motion.div>
        );
      default:
        return <HelpCircle size={iconSize} className={baseClass} />;
    }
  };

  return (
    <div className="w-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-white/40 dark:bg-slate-950/20 backdrop-blur-sm max-w-md mx-auto">
      <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center shadow-inner mb-4">
        {getIcon()}
      </div>
      <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">{title}</h3>
      <p className="mt-2 text-2xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button
          onClick={onAction}
          className="mt-5 bg-primary-blue hover:bg-blue-700 text-white text-xs h-8 px-4 font-semibold shadow-sm cursor-pointer"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyStateCard;
