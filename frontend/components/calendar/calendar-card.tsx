'use client';

import React, { useState } from 'react';
import { useDashboardStore } from '../../store/dashboardStore';
import { CalendarEvent } from '../../types/dashboard';
import { Clock, MapPin, Tag } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface CalendarCardProps {
  limit?: number;
  showFullGrid?: boolean;
}

export const CalendarCard: React.FC<CalendarCardProps> = ({ limit = 4, showFullGrid = false }) => {
  const { events } = useDashboardStore();
  const [selectedType, setSelectedType] = useState<string>('all');

  const filteredEvents = selectedType === 'all' 
    ? events 
    : events.filter(e => e.type === selectedType);

  const displayedEvents = limit ? filteredEvents.slice(0, limit) : filteredEvents;

  const typeStyles: Record<CalendarEvent['type'], { bg: string; text: string; dot: string; label: string }> = {
    exam: { bg: 'bg-red-50 text-red-800 border-red-200', text: 'text-red-800', dot: 'bg-red-500', label: 'Exam' },
    holiday: { bg: 'bg-emerald-50 text-emerald-800 border-emerald-200', text: 'text-emerald-800', dot: 'bg-emerald-500', label: 'Holiday' },
    meeting: { bg: 'bg-indigo-50 text-indigo-800 border-indigo-200', text: 'text-indigo-800', dot: 'bg-indigo-500', label: 'Meeting' },
    event: { bg: 'bg-blue-50 text-blue-800 border-blue-200', text: 'text-blue-800', dot: 'bg-blue-500', label: 'Event' },
  };

  return (
    <div className="space-y-6">
      {/* Type Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {['all', 'exam', 'holiday', 'meeting', 'event'].map((type) => (
          <button
            key={type}
            onClick={() => setSelectedType(type)}
            className={twMerge(
              'px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider border rounded-xl transition-all cursor-pointer',
              selectedType === type
                ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
            )}
          >
            {type}
          </button>
        ))}
      </div>

      {showFullGrid ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {displayedEvents.map((event) => {
            const styles = typeStyles[event.type];
            return (
              <div
                key={event.id}
                className="p-5 rounded-2xl bg-white border border-slate-250/50 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <span className={twMerge('px-2.5 py-0.5 rounded-lg text-[9px] font-black uppercase border', styles.bg)}>
                      {styles.label}
                    </span>
                    <span className="text-xs font-bold text-slate-400">
                      {event.date}
                    </span>
                  </div>
                  <h4 className="text-base font-extrabold text-slate-900 leading-snug">
                    {event.title}
                  </h4>
                </div>

                <div className="space-y-1.5 mt-4 pt-4 border-t border-slate-100 text-xs font-semibold text-slate-500">
                  {event.time && (
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-slate-400 shrink-0" />
                      <span>{event.time}</span>
                    </div>
                  )}
                  {event.location && (
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-slate-400 shrink-0" />
                      <span>{event.location}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Simple Card List view */
        <div className="space-y-4">
          {displayedEvents.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-400 font-medium bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              No upcoming events in this category.
            </div>
          ) : (
            displayedEvents.map((event) => {
              const styles = typeStyles[event.type];
              return (
                <div
                  key={event.id}
                  className="flex gap-4 p-4 bg-white border border-slate-200/50 rounded-2xl shadow-sm hover:border-slate-300 transition-colors"
                >
                  <div className="w-12 h-12 bg-slate-50 rounded-xl border border-slate-200 flex flex-col items-center justify-center shrink-0">
                    <span className="text-[9px] font-bold text-slate-400 uppercase leading-none">
                      {new Date(event.date).toLocaleString('default', { month: 'short' })}
                    </span>
                    <span className="text-lg font-black text-slate-900 leading-none mt-1">
                      {new Date(event.date).getDate()}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-sm font-extrabold text-slate-900 leading-tight">
                      {event.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-bold text-slate-400">
                      <span className="flex items-center gap-1">
                        <Tag size={10} />
                        <span className={styles.text}>{styles.label}</span>
                      </span>
                      {event.time && (
                        <span className="flex items-center gap-1">
                          <Clock size={10} />
                          {event.time.split(' - ')[0]}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default CalendarCard;
