'use client';
/* eslint-disable react-hooks/set-state-in-effect, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { SchoolEvent } from '@/types/attendance';
import { Calendar, Clock, MapPin, Tag, Info, AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';

interface CalendarWidgetProps {
  events: SchoolEvent[];
}

export const CalendarWidget: React.FC<CalendarWidgetProps> = ({ events }) => {
  const [mounted, setMounted] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<SchoolEvent | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-[550px] w-full items-center justify-center bg-slate-50/50 rounded-2xl animate-pulse dark:bg-slate-900/20">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-400">Loading interactive calendar engine...</p>
        </div>
      </div>
    );
  }

  const handleEventClick = (info: any) => {
    const rawEvent = info.event;
    const clickedEvent: SchoolEvent = {
      id: rawEvent.id,
      title: rawEvent.title,
      start: rawEvent.startStr,
      end: rawEvent.endStr || undefined,
      type: rawEvent.extendedProps?.type || 'class',
      color: rawEvent.backgroundColor,
      extendedProps: {
        description: rawEvent.extendedProps?.description,
        classroom: rawEvent.extendedProps?.classroom,
        teacherId: rawEvent.extendedProps?.teacherId,
        subjectId: rawEvent.extendedProps?.subjectId,
      },
    };
    setSelectedEvent(clickedEvent);
  };

  const getEventBadgeClass = (type: string) => {
    switch (type) {
      case 'exam':
        return 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400';
      case 'holiday':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400';
      case 'leave':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400';
      case 'event':
        return 'bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400';
      default:
        return 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400';
    }
  };

  return (
    <div className="relative">
      <div className="border border-slate-100 bg-white/80 shadow-md backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80 rounded-3xl">
        <div className="p-4 sm:p-6 fc-theme-custom">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay',
            }}
            events={events as any}
            eventClick={handleEventClick}
            height="auto"
            aspectRatio={1.35}
            editable={false}
            selectable={false}
            selectMirror={true}
            dayMaxEvents={3}
            eventTimeFormat={{
              hour: '2-digit',
              minute: '2-digit',
              meridiem: 'short',
            }}
          />
        </div>
      </div>

      {/* Styled Event Modal */}
      <AnimatePresence>
        {selectedEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="absolute top-3 right-3">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setSelectedEvent(null)}
                  className="h-7 w-7 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="p-6">
                <div className="flex items-center gap-2">
                  <span className={`rounded-md px-2 py-0.5 text-2xs font-semibold uppercase tracking-wider ${getEventBadgeClass(selectedEvent.type)}`}>
                    {selectedEvent.type}
                  </span>
                </div>

                <h4 className="mt-2 text-lg font-bold text-slate-800 dark:text-slate-100 leading-tight">
                  {selectedEvent.title}
                </h4>

                <div className="mt-4 space-y-3">
                  {/* Date Time */}
                  <div className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-350">
                    <Calendar className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold block">Date Slot</span>
                      <span className="text-xs">
                        {new Date(selectedEvent.start).toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Hours */}
                  {selectedEvent.start.includes('T') && (
                    <div className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-350">
                      <Clock className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold block">Time Period</span>
                        <span className="text-xs">
                          {new Date(selectedEvent.start).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                          {selectedEvent.end && ` - ${new Date(selectedEvent.end).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}`}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Location / Classroom */}
                  {selectedEvent.extendedProps?.classroom && (
                    <div className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-350">
                      <MapPin className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold block">Classroom / Location</span>
                        <span className="text-xs">{selectedEvent.extendedProps.classroom}</span>
                      </div>
                    </div>
                  )}

                  {/* Description */}
                  {selectedEvent.extendedProps?.description && (
                    <div className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-350">
                      <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold block">Additional Details</span>
                        <p className="text-xs leading-relaxed mt-0.5">
                          {selectedEvent.extendedProps.description}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex justify-end">
                  <Button
                    size="sm"
                    onClick={() => setSelectedEvent(null)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4"
                  >
                    Got it
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CalendarWidget;
