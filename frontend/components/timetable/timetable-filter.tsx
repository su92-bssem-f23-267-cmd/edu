'use client';

import React from 'react';
import { useTimetableStore } from '@/store/timetableStore';
import { useClassStore } from '@/store/classStore';
import { useTeacherStore } from '@/store/teacherStore';

interface TimetableFilterProps {
  showTeacherFilter?: boolean;
  showClassFilter?: boolean;
}

export const TimetableFilter: React.FC<TimetableFilterProps> = ({
  showTeacherFilter = true,
  showClassFilter = true,
}) => {
  const { filterClass, filterTeacher, setFilterClass, setFilterTeacher } = useTimetableStore();
  const { classes } = useClassStore();
  const { teachers } = useTeacherStore();

  const activeClasses = classes.filter((c) => c.status === 'Active');
  const activeTeachers = teachers.filter((t) => t.status === 'Active');

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-100 bg-white/50 p-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/50">
      {showClassFilter && (
        <div className="flex flex-col gap-1.5 min-w-[150px] flex-1 sm:flex-initial">
          <label htmlFor="class-select" className="text-2xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Select Class Cohort
          </label>
          <select
            id="class-select"
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">All Classes</option>
            {activeClasses.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.name} ({cls.section})
              </option>
            ))}
          </select>
        </div>
      )}

      {showTeacherFilter && (
        <div className="flex flex-col gap-1.5 min-w-[150px] flex-1 sm:flex-initial">
          <label htmlFor="teacher-select" className="text-2xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Select Teacher Schedule
          </label>
          <select
            id="teacher-select"
            value={filterTeacher}
            onChange={(e) => setFilterTeacher(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">All Teachers</option>
            {activeTeachers.map((teach) => (
              <option key={teach.id} value={teach.id}>
                {teach.name}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
};

export default TimetableFilter;
