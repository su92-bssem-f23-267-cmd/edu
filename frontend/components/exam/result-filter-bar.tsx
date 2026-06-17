import React from 'react';
import { useExamStore } from '@/store/examStore';
import { useClassStore } from '@/store/classStore';
import { useSubjectStore } from '@/store/subjectStore';

interface ResultFilterBarProps {
  selectedExamId: string | null;
  selectedClassId: string | null;
  selectedSubjectId?: string | null; // optional subject
  onExamChange: (id: string) => void;
  onClassChange: (id: string) => void;
  onSubjectChange?: (id: string) => void;
  showSubjectFilter?: boolean;
}

export const ResultFilterBar: React.FC<ResultFilterBarProps> = ({
  selectedExamId,
  selectedClassId,
  selectedSubjectId,
  onExamChange,
  onClassChange,
  onSubjectChange,
  showSubjectFilter = false,
}) => {
  const { exams } = useExamStore();
  const { classes } = useClassStore();
  const { subjects } = useSubjectStore();

  return (
    <div className="flex flex-col sm:flex-row gap-4 p-5 rounded-2xl border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
      {/* Exam Filter */}
      <div className="flex-1 space-y-1">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
          Select Examination
        </label>
        <select
          value={selectedExamId || ''}
          onChange={(e) => onExamChange(e.target.value)}
          className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200"
        >
          <option value="" disabled>-- Select Exam --</option>
          {exams.map((ex) => (
            <option key={ex.id} value={ex.id}>
              {ex.title}
            </option>
          ))}
        </select>
      </div>

      {/* Class Filter */}
      <div className="flex-1 space-y-1">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
          Select cohort class
        </label>
        <select
          value={selectedClassId || ''}
          onChange={(e) => onClassChange(e.target.value)}
          className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200"
        >
          <option value="" disabled>-- Select Class --</option>
          {classes.map((cls) => (
            <option key={cls.id} value={cls.id}>
              {cls.name} - {cls.section}
            </option>
          ))}
        </select>
      </div>

      {/* Subject Filter (Conditional) */}
      {showSubjectFilter && onSubjectChange && (
        <div className="flex-1 space-y-1">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
            Select Subject
          </label>
          <select
            value={selectedSubjectId || ''}
            onChange={(e) => onSubjectChange(e.target.value)}
            className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200"
          >
            <option value="" disabled>-- Select Subject --</option>
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name} ({sub.code})
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
};

export default ResultFilterBar;
