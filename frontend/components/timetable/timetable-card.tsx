'use client';

import React from 'react';
import { TimetableEntry } from '@/types/attendance';
import { useSubjectStore } from '@/store/subjectStore';
import { useTeacherStore } from '@/store/teacherStore';
import { useClassStore } from '@/store/classStore';
import { Clock, MapPin, User2, GraduationCap } from 'lucide-react';

interface TimetableCardProps {
  entry: TimetableEntry;
  role?: 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';
}

export const TimetableCard: React.FC<TimetableCardProps> = ({ entry, role = 'STUDENT' }) => {
  const { getSubjectById } = useSubjectStore();
  const { getTeacherById } = useTeacherStore();
  const { getClassById } = useClassStore();

  const subject = getSubjectById(entry.subjectId);
  const teacher = getTeacherById(entry.teacherId);
  const classObj = getClassById(entry.classId);

  return (
    <div className="relative flex items-center justify-between gap-4 p-4 border border-slate-100 bg-white/60 dark:border-slate-800 dark:bg-slate-950/60 rounded-xl shadow-xs backdrop-blur-md">
      {/* Time Dot Indicators */}
      <div className="flex items-center gap-3">
        <div className="flex flex-col items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/40 px-2 py-2 text-center text-blue-600 dark:text-blue-400 shrink-0">
          <Clock className="h-4 w-4" />
          <span className="mt-1 text-3xs font-bold font-mono tracking-tighter">
            {entry.startTime}
          </span>
        </div>
        <div>
          <h6 className="font-bold text-slate-800 dark:text-slate-200 text-sm leading-tight">
            {subject?.name || 'Subject'}
          </h6>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            {role !== 'TEACHER' && (
              <span className="flex items-center gap-0.5">
                <User2 className="h-3 w-3" /> {teacher?.name || 'Teacher'}
              </span>
            )}
            {(role === 'ADMIN' || role === 'TEACHER') && (
              <span className="flex items-center gap-0.5 text-blue-600 dark:text-blue-400 font-medium">
                <GraduationCap className="h-3 w-3" /> {classObj ? `${classObj.name}-${classObj.section}` : 'Class'}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 font-medium bg-slate-100 dark:bg-slate-850 px-2 py-1 rounded-md shrink-0">
        <MapPin className="h-3.5 w-3.5 text-slate-400" />
        <span>{entry.classroom}</span>
      </div>
    </div>
  );
};

export default TimetableCard;
