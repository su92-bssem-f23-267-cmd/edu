import React from 'react';
import { Exam } from '@/types/exam';
import { Calendar, BookOpen, Clock, Settings, Trash2, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';

interface ExamCardProps {
  exam: Exam;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onScheduleClick?: (id: string) => void;
}

export const ExamCard: React.FC<ExamCardProps> = ({
  exam,
  onEdit,
  onDelete,
  onScheduleClick,
}) => {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN';

  const getStatusColors = (status: Exam['status']) => {
    switch (status) {
      case 'Draft':
        return 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900/30 dark:text-slate-400 dark:border-slate-800';
      case 'Scheduled':
        return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/30';
      case 'Ongoing':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30';
      case 'Completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30';
      case 'Published':
        return 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/20 dark:text-cyan-400 dark:border-cyan-900/30';
    }
  };

  const formattedStartDate = new Date(exam.startDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const formattedEndDate = new Date(exam.endDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="overflow-hidden border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-950/70 rounded-2xl p-5 flex flex-col justify-between h-full gap-4">
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
          <div>
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">
              {exam.examType}
            </span>
            <span className="text-2xs font-semibold text-blue-600 dark:text-blue-400 block mt-0.5">
              Session {exam.academicSession}
            </span>
          </div>
          <span
            className={cn(
              'px-2 py-0.5 rounded-md text-[10px] font-bold border uppercase tracking-wider',
              getStatusColors(exam.status)
            )}
          >
            {exam.status}
          </span>
        </div>

        <div className="mt-4">
          <h4 className="font-bold text-slate-800 dark:text-slate-100 leading-snug">{exam.title}</h4>
          {exam.description && (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
              {exam.description}
            </p>
          )}
        </div>

        <div className="mt-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs text-slate-650 dark:text-slate-350">
            <Calendar className="h-4 w-4 text-blue-500 shrink-0" />
            <span className="font-medium">
              {formattedStartDate} {exam.startDate !== exam.endDate && `- ${formattedEndDate}`}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-650 dark:text-slate-350">
            <BookOpen className="h-4 w-4 text-purple-500 shrink-0" />
            <span className="font-medium">
              {exam.subjects.length} {exam.subjects.length === 1 ? 'subject' : 'subjects'}: {exam.subjects.join(', ')}
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100/65 pt-3.5 dark:border-slate-800/65 flex flex-wrap items-center justify-between gap-2">
        {onScheduleClick && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onScheduleClick(exam.id)}
            className="text-xs h-8 gap-1.5 px-3"
          >
            <Clock className="h-3.5 w-3.5" />
            View Schedule
          </Button>
        )}

        {isAdmin && (onEdit || onDelete) && (
          <div className="flex items-center gap-1.5 ml-auto">
            {onEdit && (
              <Button
                size="icon"
                variant="ghost"
                onClick={() => onEdit(exam.id)}
                className="h-8 w-8 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg dark:text-slate-400 dark:hover:text-white"
                title="Edit Exam"
              >
                <Edit className="h-3.5 w-3.5" />
              </Button>
            )}
            {onDelete && (
              <Button
                size="icon"
                variant="ghost"
                onClick={() => onDelete(exam.id)}
                className="h-8 w-8 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg dark:hover:bg-rose-950/20"
                title="Delete Exam"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExamCard;
