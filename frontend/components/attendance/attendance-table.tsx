'use client';

import React, { useState } from 'react';
import { Student } from '../../types/academic';
import { AttendanceStatus } from '../../types/attendance';
import { twMerge } from 'tailwind-merge';
import { User, ShieldAlert, Sparkles } from 'lucide-react';

interface AttendanceRow {
  student: Student;
  status: AttendanceStatus;
  remarks: string;
}

interface AttendanceTableProps {
  studentsList: Student[];
  records: Record<string, { status: AttendanceStatus; remarks: string }>;
  onRecordChange: (studentId: string, status: AttendanceStatus, remarks: string) => void;
  isLoading?: boolean;
}

export const AttendanceTable: React.FC<AttendanceTableProps> = ({
  studentsList,
  records,
  onRecordChange,
  isLoading = false
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const statusToggles: { value: AttendanceStatus; label: string; activeClass: string; inactiveClass: string }[] = [
    { 
      value: 'Present', 
      label: 'P', 
      activeClass: 'bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-500/10',
      inactiveClass: 'hover:bg-emerald-50 text-emerald-600 border-emerald-200' 
    },
    { 
      value: 'Absent', 
      label: 'A', 
      activeClass: 'bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-500/10',
      inactiveClass: 'hover:bg-rose-50 text-rose-600 border-rose-200' 
    },
    { 
      value: 'Late', 
      label: 'L', 
      activeClass: 'bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/10',
      inactiveClass: 'hover:bg-amber-50 text-amber-600 border-amber-200' 
    },
    { 
      value: 'Excused', 
      label: 'E', 
      activeClass: 'bg-sky-500 text-white border-sky-500 shadow-md shadow-sky-500/10',
      inactiveClass: 'hover:bg-sky-50 text-sky-600 border-sky-200' 
    }
  ];

  const filteredStudents = studentsList.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.rollNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    const record = records[s.id];
    const matchesStatus = filterStatus === 'all' || (record && record.status === filterStatus);

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="w-full space-y-4">
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-slate-50/50 p-3.5 border border-slate-200/60 rounded-2xl">
        <input
          type="text"
          placeholder="Filter roster by student name or roll..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full sm:w-72 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-primary-blue text-slate-800"
        />

        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <span className="text-[10px] text-slate-400 font-bold uppercase shrink-0">Filter:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-extrabold text-slate-700 outline-none focus:border-primary-blue transition-all cursor-pointer"
          >
            <option value="all">All Roster</option>
            <option value="Present">Present Only</option>
            <option value="Absent">Absent Only</option>
            <option value="Late">Late Only</option>
            <option value="Excused">Excused Only</option>
          </select>
        </div>
      </div>

      {/* Roster Container */}
      <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-sm hidden md:block">
        <table className="w-full border-collapse text-left text-xs font-semibold text-slate-650">
          <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-6 py-4">Student</th>
              <th className="px-6 py-4">Roll Number</th>
              <th className="px-6 py-4 text-center">Attendance Status</th>
              <th className="px-6 py-4">Remarks / Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => {
                const rec = records[student.id] || { status: 'Present', remarks: '' };

                return (
                  <tr key={student.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="px-6 py-4 align-middle">
                      <div className="flex items-center gap-3">
                        {student.profilePicture ? (
                          <img src={student.profilePicture} alt={student.name} className="w-8 h-8 rounded-lg object-cover border border-slate-200/50" />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-blue-50 text-primary-blue flex items-center justify-center font-black text-xs">
                            {student.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                          </div>
                        )}
                        <div>
                          <span className="font-extrabold text-slate-900 block leading-tight">{student.name}</span>
                          <span className="text-[10px] text-slate-400 font-bold block mt-0.5">{student.gender}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 align-middle text-slate-800 font-mono font-bold">
                      {student.rollNumber}
                    </td>
                    <td className="px-6 py-4 align-middle text-center" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex rounded-xl bg-slate-100/60 p-0.5 border border-slate-200/40 gap-0.5">
                        {statusToggles.map((toggle) => {
                          const isActive = rec.status === toggle.value;
                          return (
                            <button
                              key={toggle.value}
                              type="button"
                              onClick={() => onRecordChange(student.id, toggle.value, rec.remarks)}
                              className={twMerge(
                                'w-8 h-8 flex items-center justify-center rounded-lg text-xs font-black transition-all border border-transparent cursor-pointer focus:outline-none',
                                isActive ? toggle.activeClass : toggle.inactiveClass
                              )}
                              title={toggle.value}
                            >
                              {toggle.label}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4 align-middle">
                      <input
                        type="text"
                        placeholder="Add optional notes..."
                        value={rec.remarks}
                        onChange={(e) => onRecordChange(student.id, rec.status, e.target.value)}
                        className="w-full max-w-[240px] px-3 py-1.5 border border-slate-200/70 focus:border-primary-blue focus:bg-white rounded-lg text-xs outline-none bg-slate-50/30 text-slate-750 font-semibold"
                      />
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={4} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center text-slate-400">
                    <ShieldAlert size={32} className="text-slate-300 mb-2 animate-pulse" />
                    <p className="font-bold">No students found matching filters.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile view replacements list (< 768px) */}
      <div className="block md:hidden space-y-3">
        {filteredStudents.length > 0 ? (
          filteredStudents.map((student) => {
            const rec = records[student.id] || { status: 'Present', remarks: '' };

            return (
              <div key={student.id} className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-3.5">
                <div className="flex items-center gap-3">
                  {student.profilePicture ? (
                    <img src={student.profilePicture} alt={student.name} className="w-10 h-10 rounded-xl object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-primary-blue flex items-center justify-center font-black text-xs shrink-0">
                      {student.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                    </div>
                  )}
                  <div className="min-w-0">
                    <span className="font-black text-slate-900 block truncate">{student.name}</span>
                    <span className="text-[10px] text-slate-400 font-bold block mt-0.5">Roll: {student.rollNumber}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 pt-2.5 border-t border-slate-50">
                  {/* Status Group */}
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Status</span>
                    <div className="inline-flex rounded-xl bg-slate-100/60 p-0.5 border border-slate-200/40 gap-0.5">
                      {statusToggles.map((toggle) => {
                        const isActive = rec.status === toggle.value;
                        return (
                          <button
                            key={toggle.value}
                            type="button"
                            onClick={() => onRecordChange(student.id, toggle.value, rec.remarks)}
                            className={twMerge(
                              'w-8 h-8 flex items-center justify-center rounded-lg text-xs font-black transition-all border border-transparent cursor-pointer',
                              isActive ? toggle.activeClass : toggle.inactiveClass
                            )}
                          >
                            {toggle.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Remarks Input */}
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[10px] text-slate-400 font-bold uppercase shrink-0">Notes</span>
                    <input
                      type="text"
                      placeholder="Add optional notes..."
                      value={rec.remarks}
                      onChange={(e) => onRecordChange(student.id, rec.status, e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[11px] outline-none text-slate-750 font-semibold"
                    />
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-12 text-center bg-white border border-dashed border-slate-200 rounded-2xl">
            <ShieldAlert size={32} className="text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-400 font-bold">No students matching roster search.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceTable;
