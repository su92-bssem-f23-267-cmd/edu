import React from 'react';
import { SearchItem } from '../../store/searchStore';
import { Users, GraduationCap, Shield, Calendar, BookOpen, Award, FileText, Bell, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchResultCardProps {
  item: SearchItem;
  isSelected: boolean;
  onClick: () => void;
}

export const SearchResultCard: React.FC<SearchResultCardProps> = ({
  item,
  isSelected,
  onClick,
}) => {
  const getIcon = () => {
    const size = 14;
    switch (item.category) {
      case 'Students':
        return <GraduationCap size={size} />;
      case 'Teachers':
        return <Shield size={size} />;
      case 'Parents':
        return <Heart size={size} />;
      case 'Classes':
        return <Calendar size={size} />;
      case 'Subjects':
        return <BookOpen size={size} />;
      case 'Results':
        return <Award size={size} />;
      case 'Notifications':
        return <Bell size={size} />;
      default:
        return <FileText size={size} />;
    }
  };

  const getCategoryColor = () => {
    switch (item.category) {
      case 'Students':
        return 'bg-blue-50 dark:bg-blue-950/45 text-primary-blue dark:text-neon-blue';
      case 'Teachers':
        return 'bg-emerald-50 dark:bg-emerald-950/45 text-emerald-600 dark:text-emerald-450';
      case 'Parents':
        return 'bg-rose-50 dark:bg-rose-950/45 text-rose-500 dark:text-rose-400';
      case 'Classes':
        return 'bg-indigo-50 dark:bg-indigo-950/45 text-indigo-600 dark:text-indigo-400';
      case 'Subjects':
        return 'bg-purple-50 dark:bg-purple-950/45 text-purple-650 dark:text-purple-400';
      case 'Results':
        return 'bg-amber-50 dark:bg-amber-950/45 text-amber-600 dark:text-amber-450';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400';
    }
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 p-3 rounded-2xl transition-all cursor-pointer border border-transparent text-left focus:outline-none select-none',
        isSelected
          ? 'bg-slate-100/80 dark:bg-slate-800 border-slate-200/40 dark:border-slate-700/50'
          : 'hover:bg-slate-50/50 dark:hover:bg-slate-950/20'
      )}
    >
      {/* Category Icon Badge */}
      <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center shrink-0', getCategoryColor())}>
        {getIcon()}
      </div>

      {/* Texts details */}
      <div className="flex-grow min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-bold text-slate-800 dark:text-white truncate">{item.title}</span>
          <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 shrink-0">{item.category}</span>
        </div>
        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{item.subtitle}</p>
      </div>
    </button>
  );
};

export default SearchResultCard;
