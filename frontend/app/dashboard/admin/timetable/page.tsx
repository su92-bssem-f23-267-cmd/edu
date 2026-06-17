'use client';
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import React, { useState } from 'react';
import Link from 'next/link';
import { useTimetableStore } from '@/store/timetableStore';
import { useClassStore } from '@/store/classStore';
import { useSubjectStore } from '@/store/subjectStore';
import { useTeacherStore } from '@/store/teacherStore';
import { TimetableGrid } from '@/components/timetable/timetable-grid';
import { TimetableFilter } from '@/components/timetable/timetable-filter';
import { DayOfWeek } from '@/types/attendance';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Calendar, Plus, X, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';

const periodSchema = z.object({
  classId: z.string().min(1, { message: 'Cohort class is required' }),
  subjectId: z.string().min(1, { message: 'Subject is required' }),
  teacherId: z.string().min(1, { message: 'Teacher is required' }),
  day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
  startTime: z.string().min(1, { message: 'Start time is required' }),
  endTime: z.string().min(1, { message: 'End time is required' }),
  classroom: z.string().min(2, { message: 'Classroom location is required' }),
});

type PeriodFormValues = z.infer<typeof periodSchema>;

export default function AdminTimetablePage() {
  const { timetable, filterClass, filterTeacher, addTimetableEntry, deleteTimetableEntry } = useTimetableStore();
  const { classes } = useClassStore();
  const { subjects } = useSubjectStore();
  const { teachers } = useTeacherStore();

  const [showAddModal, setShowAddModal] = useState(false);

  const activeClasses = classes.filter((c) => c.status === 'Active');
  const activeSubjects = subjects.filter((s) => s.status === 'Active');
  const activeTeachers = teachers.filter((t) => t.status === 'Active');

  // React Hook Form for new period slots
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<PeriodFormValues>({
    resolver: zodResolver(periodSchema) as any,
    defaultValues: {
      classId: activeClasses[0]?.id || '',
      subjectId: activeSubjects[0]?.id || '',
      teacherId: activeTeachers[0]?.id || '',
      day: 'Monday',
      startTime: '09:00',
      endTime: '10:30',
      classroom: '',
    },
  });

  const handleDelete = (id: string) => {
    deleteTimetableEntry(id);
    toast.success('Timetable period deleted successfully.');
  };

  const onSubmit = (data: PeriodFormValues) => {
    // Basic scheduling validations
    const startNum = parseInt(data.startTime.replace(':', ''), 10);
    const endNum = parseInt(data.endTime.replace(':', ''), 10);

    if (endNum <= startNum) {
      toast.error('End time must be after the start time.');
      return;
    }

    addTimetableEntry({
      classId: data.classId,
      subjectId: data.subjectId,
      teacherId: data.teacherId,
      day: data.day as DayOfWeek,
      startTime: data.startTime,
      endTime: data.endTime,
      classroom: data.classroom,
    });

    toast.success('New class slot scheduled successfully!');
    setShowAddModal(false);
    reset();
  };

  // Filter the timetable records depending on the selected filters
  const filteredTimetable = timetable.filter((entry) => {
    const matchClass = filterClass === 'all' || entry.classId === filterClass;
    const matchTeacher = filterTeacher === 'all' || entry.teacherId === filterTeacher;
    return matchClass && matchTeacher;
  });

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto relative">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-5 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/admin/attendance" passHref>
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full border border-slate-100 bg-white/50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/50">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <span className="text-3xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Administration</span>
            <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none mt-0.5">
              Weekly Timetable Builder
            </h1>
          </div>
        </div>

        <div>
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-9 px-4 shadow-sm gap-1.5"
          >
            <Plus className="h-4 w-4" />
            Add Period Slot
          </Button>
        </div>
      </div>

      {/* Filter toolbar */}
      <TimetableFilter />

      {/* Main Weekly Schedule Grid */}
      <Card className="border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
        <CardHeader className="pb-3">
          <CardTitle className="text-md font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-blue-500" />
            Cohort Matrix View
          </CardTitle>
          <CardDescription className="text-2xs text-slate-500">
            Timetable logs are listed side-by-side on desktop. To delete slots, hover over the card and click the delete button.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TimetableGrid
            entries={filteredTimetable}
            role="ADMIN"
            onDelete={handleDelete}
          />
        </CardContent>
      </Card>

      {/* Add Period Dialog modal */}
      <AnimatePresence>
        {showAddModal && (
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
                  onClick={() => setShowAddModal(false)}
                  className="h-7 w-7 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="p-6">
                <h4 className="text-md font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Calendar className="h-4.5 w-4.5 text-blue-500" />
                  Schedule New Class Period
                </h4>
                <p className="text-3xs text-slate-450 dark:text-slate-400 mt-0.5">
                  Allocate cohort streams, classrooms, and teachers to weekly slots.
                </p>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 mt-4">
                  {/* Select class */}
                  <div className="space-y-1">
                    <Label htmlFor="classId" className="text-xs">Class Cohort</Label>
                    <select
                      id="classId"
                      {...register('classId')}
                      className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                    >
                      {activeClasses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.section})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Select subject */}
                  <div className="space-y-1">
                    <Label htmlFor="subjectId" className="text-xs">Assigned Subject</Label>
                    <select
                      id="subjectId"
                      {...register('subjectId')}
                      className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                    >
                      {activeSubjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Select teacher */}
                  <div className="space-y-1">
                    <Label htmlFor="teacherId" className="text-xs">Class Instructor</Label>
                    <select
                      id="teacherId"
                      {...register('teacherId')}
                      className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                    >
                      {activeTeachers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Day of Week */}
                  <div className="space-y-1">
                    <Label htmlFor="day" className="text-xs">Weekday</Label>
                    <select
                      id="day"
                      {...register('day')}
                      className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                    >
                      <option value="Monday">Monday</option>
                      <option value="Tuesday">Tuesday</option>
                      <option value="Wednesday">Wednesday</option>
                      <option value="Thursday">Thursday</option>
                      <option value="Friday">Friday</option>
                      <option value="Saturday">Saturday</option>
                      <option value="Sunday">Sunday</option>
                    </select>
                  </div>

                  {/* Timings range */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="startTime" className="text-xs">Start Time</Label>
                      <Input
                        id="startTime"
                        type="time"
                        {...register('startTime')}
                        className="text-xs py-1 h-8"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="endTime" className="text-xs">End Time</Label>
                      <Input
                        id="endTime"
                        type="time"
                        {...register('endTime')}
                        className="text-xs py-1 h-8"
                      />
                    </div>
                  </div>

                  {/* Classroom location */}
                  <div className="space-y-1">
                    <Label htmlFor="classroom" className="text-xs">Classroom / Location</Label>
                    <Input
                      id="classroom"
                      placeholder="e.g. Physics Lab, Room 204"
                      {...register('classroom')}
                      className="text-xs py-1 h-8"
                    />
                    {errors.classroom && (
                      <p className="text-3xs font-semibold text-rose-500">{errors.classroom.message}</p>
                    )}
                  </div>

                  <div className="pt-2 flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setShowAddModal(false)}
                      className="text-slate-500 text-xs px-3 h-8"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 h-8"
                    >
                      Schedule Period
                    </Button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
