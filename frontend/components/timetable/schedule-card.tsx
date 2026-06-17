'use client';

import React from 'react';
import { TimetableEntry } from '@/types/attendance';
import { useSubjectStore } from '@/store/subjectStore';
import { useTeacherStore } from '@/store/teacherStore';
import { useClassStore } from '@/store/classStore';
import { MapPin, Clock, User, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';

interface ScheduleCardProps {
  entry: TimetableEntry;
  role?: 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';
  onDelete?: (id: string) => void;
}

export const ScheduleCard: React.FC<ScheduleCardProps> = ({
  entry,
  role = 'STUDENT',
  onDelete,
}) => {
  const { getSubjectById } = useSubjectStore();
  const { getTeacherById } = useTeacherStore();
  const { getClassById } = useClassStore();

  const subject = getSubjectById(entry.subjectId);
  const teacher = getTeacherById(entry.teacherId);
  const classObj = getClassById(entry.classId);

  const getColors = (subjectName: string = '') => {
    const name = subjectName.toLowerCase();
    if (name.includes('physics') || name.includes('thermo') || name.includes('science')) {
      return {
        bg: 'bg-indigo-50/70 border-indigo-100 hover:border-indigo-300 dark:bg-indigo-950/20 dark:border-indigo-900/40 dark:hover:border-indigo-800',
        text: 'text-indigo-700 dark:text-indigo-300',
        accent: 'bg-indigo-500',
      };
    }
    if (name.includes('algebra') || name.includes('math') || name.includes('calculus')) {
      return {
        bg: 'bg-emerald-50/70 border-emerald-100 hover:border-emerald-300 dark:bg-emerald-950/20 dark:border-emerald-900/40 dark:hover:border-emerald-800',
        text: 'text-emerald-700 dark:text-emerald-300',
        accent: 'bg-emerald-500',
      };
    }
    return {
      bg: 'bg-blue-50/70 border-blue-100 hover:border-blue-300 dark:bg-blue-950/20 dark:border-blue-900/40 dark:hover:border-blue-800',
      text: 'text-blue-700 dark:text-blue-300',
      accent: 'bg-blue-500',
    };
  };

  const colors = getColors(subject?.name);

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className="w-full"
    >
      <div className={`relative overflow-hidden border bg-white/50 shadow-2xs backdrop-blur-sm transition-all duration-300 dark:bg-slate-950/40 rounded-xl ${colors.bg}`}>
        {/* Color stripe left indicator */}
        <div className={`absolute top-0 bottom-0 left-0 w-1 ${colors.accent}`} />
        
        <div className="p-4 pl-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                <h5 className="font-bold text-slate-800 dark:text-slate-100">
                  {subject?.name || 'Unknown Subject'}
                </h5>
              </div>
              
              {role !== 'TEACHER' && (
                <div className="mt-1 flex items-center gap-1 text-xs text-slate-600 dark:text-slate-350">
                  <User className="h-3 w-3 text-slate-400" />
                  <span>{teacher?.name || 'Assigned Instructor'}</span>
                </div>
              )}
              
              {(role === 'ADMIN' || role === 'TEACHER') && (
                <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                  <span>Cohort: {classObj ? `${classObj.name}-${classObj.section}` : 'N/A'}</span>
                </div>
              )}
            </div>
            
            <div className="text-right">
              <span className="inline-flex items-center gap-1 text-2xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {entry.day}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/40 pt-3 dark:border-slate-800/40">
            <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-405">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-semibold">{entry.startTime} - {entry.endTime}</span>
            </div>

            <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-405">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              <span>{entry.classroom}</span>
            </div>
          </div>

          {role === 'ADMIN' && onDelete && (
            <button
              onClick={() => onDelete(entry.id)}
              className="absolute top-2 right-2 rounded-full p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 transition-all opacity-0 group-hover:opacity-100 md:opacity-100"
              title="Delete Time Period"
            >
              <svg xmlns="http://www.w3.org/2500/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ScheduleCard;
