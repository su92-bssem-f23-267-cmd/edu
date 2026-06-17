'use client';

import React from 'react';
import { Search, Calendar, Filter } from 'lucide-react';
import { Class } from '../../types/academic';

interface AttendanceFilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedClassId?: string;
  onClassChange?: (classId: string) => void;
  classesList?: Class[];
  selectedDate: string;
  onDateChange: (date: string) => void;
  placeholder?: string;
}

export const AttendanceFilterBar: React.FC<AttendanceFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedClassId,
  onClassChange,
  classesList = [],
  selectedDate,
  onDateChange,
  placeholder = 'Search students...'
}) => {
  return (
    <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 border border-slate-200/80 rounded-2xl shadow-sm mb-6 w-full">
      
      {/* Search Bar */}
      <div className="relative w-full md:w-80">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-primary-blue focus:bg-white rounded-xl text-xs font-semibold outline-none transition-all duration-300 text-slate-900 placeholder:text-slate-400 focus:shadow-sm"
        />
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
      </div>

      {/* Selectors */}
      <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto items-stretch sm:items-center">
        {/* Date Selector */}
        <div className="relative flex items-center">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
            className="pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-extrabold text-slate-800 outline-none focus:border-primary-blue transition-all cursor-pointer focus:ring-4 focus:ring-blue-100"
          />
          <Calendar size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>

        {/* Class Filter (Optional) */}
        {onClassChange && (
          <div className="relative flex items-center">
            <select
              value={selectedClassId}
              onChange={(e) => onClassChange(e.target.value)}
              className="pl-9 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-extrabold text-slate-800 outline-none focus:border-primary-blue transition-all cursor-pointer appearance-none focus:ring-4 focus:ring-blue-100"
            >
              <option value="all">All Classes</option>
              {classesList.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} - Section {cls.section}
                </option>
              ))}
            </select>
            <Filter size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none flex items-center justify-center text-slate-400">
              ▼
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default AttendanceFilterBar;
