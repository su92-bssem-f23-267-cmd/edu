import React from 'react';
import { ExamScheduleSlot } from '@/types/exam';
import { Calendar, Clock, MapPin, User, ChevronRight } from 'lucide-react';

interface ExamScheduleTableProps {
  slots: ExamScheduleSlot[];
}

export const ExamScheduleTable: React.FC<ExamScheduleTableProps> = ({ slots }) => {
  if (!slots || slots.length === 0) {
    return (
      <div className="text-center p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
        <p className="text-sm text-slate-500">No schedule details published for this examination yet.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Desktop View Table */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/75 border-b border-slate-100 text-3xs font-extrabold uppercase tracking-widest text-slate-400 dark:bg-slate-900/50 dark:border-slate-800">
              <th className="py-4 px-5">Subject</th>
              <th className="py-4 px-5">Date & Day</th>
              <th className="py-4 px-5">Timing</th>
              <th className="py-4 px-5">Venue Room</th>
              <th className="py-4 px-5">Invigilator</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100/60 text-xs text-slate-700 dark:divide-slate-850 dark:text-slate-300">
            {slots.map((slot, index) => (
              <tr key={`${slot.subjectName}-${index}`} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                <td className="py-4 px-5 font-bold text-slate-850 dark:text-slate-100">
                  {slot.subjectName}
                </td>
                <td className="py-4 px-5">
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {new Date(slot.examDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">{slot.day}</span>
                  </div>
                </td>
                <td className="py-4 px-5">
                  <div className="flex items-center gap-1.5 font-medium text-slate-650 dark:text-slate-350">
                    <Clock className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                    <span>{slot.startTime} - {slot.endTime}</span>
                  </div>
                </td>
                <td className="py-4 px-5">
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-medium">
                    <MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                    <span>{slot.venue}</span>
                  </div>
                </td>
                <td className="py-4 px-5">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                    <User className="h-3.5 w-3.5 text-purple-500 shrink-0" />
                    <span>{slot.invigilatorName}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View */}
      <div className="grid md:hidden gap-3.5">
        {slots.map((slot, index) => (
          <div
            key={`${slot.subjectName}-${index}`}
            className="p-4 border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 rounded-2xl flex flex-col gap-3"
          >
            <div className="flex justify-between items-start gap-2 border-b border-slate-100 pb-2 dark:border-slate-800">
              <div>
                <span className="text-3xs font-extrabold uppercase text-slate-400 tracking-wider">Exam paper</span>
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 mt-0.5">
                  {slot.subjectName}
                </h4>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-300" />
            </div>

            <div className="grid grid-cols-2 gap-y-2.5 gap-x-2 text-2xs">
              <div className="flex items-center gap-2 text-slate-650 dark:text-slate-350 font-medium">
                <Calendar className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200 leading-none">
                    {new Date(slot.examDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                  <span className="text-[9px] text-slate-450">{slot.day}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-slate-650 dark:text-slate-350 font-medium">
                <Clock className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200 leading-none">{slot.startTime}</p>
                  <span className="text-[9px] text-slate-450">to {slot.endTime}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-slate-650 dark:text-slate-350 font-medium">
                <MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200 leading-none">{slot.venue}</p>
                  <span className="text-[9px] text-slate-450">Room / Hall</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-slate-650 dark:text-slate-350 font-medium">
                <User className="h-3.5 w-3.5 text-purple-500 shrink-0" />
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200 leading-none">{slot.invigilatorName}</p>
                  <span className="text-[9px] text-slate-450">Invigilator</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExamScheduleTable;
