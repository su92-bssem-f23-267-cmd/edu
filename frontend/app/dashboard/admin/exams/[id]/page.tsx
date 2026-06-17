'use client';

import React, { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useExamStore } from '@/store/examStore';
import { useTeacherStore } from '@/store/teacherStore';
import { ExamScheduleSlot, ExamSchedule } from '@/types/exam';
import { ChevronLeft, Plus, Clock, MapPin, User, Calendar, Trash2, Save, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function AdminExamScheduleSlotsPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  
  const { getExamById, getScheduleByExamId, saveSchedule } = useExamStore();
  const { teachers } = useTeacherStore();

  const exam = getExamById(id);
  const existingSchedule = getScheduleByExamId(id);

  const [slots, setSlots] = useState<ExamScheduleSlot[]>([]);
  
  // New slot form state
  const [subjectName, setSubjectName] = useState('');
  const [examDate, setExamDate] = useState('');
  const [startTime, setStartTime] = useState('09:00 AM');
  const [endTime, setEndTime] = useState('12:00 PM');
  const [venue, setVenue] = useState('Main Examination Hall');
  const [invigilatorName, setInvigilatorName] = useState('');

  useEffect(() => {
    if (existingSchedule) {
      setSlots(existingSchedule.slots);
    }
  }, [existingSchedule]);

  if (!exam) {
    return (
      <div className="p-12 text-center">
        <p className="text-sm text-slate-500">Exam details not found.</p>
        <Button onClick={() => router.push('/dashboard/admin/exams')} className="mt-4 text-xs">
          Back to list
        </Button>
      </div>
    );
  }

  // Pre-load first subject
  useEffect(() => {
    if (exam && exam.subjects.length > 0 && !subjectName) {
      setSubjectName(exam.subjects[0]);
    }
    if (teachers.length > 0 && !invigilatorName) {
      setInvigilatorName(teachers[0].name);
    }
  }, [exam, teachers, subjectName, invigilatorName]);

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examDate) {
      alert('Please specify an examination date.');
      return;
    }

    // Get Day of week
    const dateObj = new Date(examDate);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = days[dateObj.getDay()];

    const newSlot: ExamScheduleSlot = {
      subjectName,
      examDate,
      day: dayName,
      startTime,
      endTime,
      venue,
      invigilatorName,
    };

    setSlots((prev) => {
      // Exclude existing slots for the same subject
      const clean = prev.filter((s) => s.subjectName !== subjectName);
      return [...clean, newSlot].sort((a, b) => new Date(a.examDate).getTime() - new Date(b.examDate).getTime());
    });

    // Reset date/subject selector
    setExamDate('');
  };

  const handleRemoveSlot = (subject: string) => {
    setSlots((prev) => prev.filter((s) => s.subjectName !== subject));
  };

  const handleSaveAll = () => {
    saveSchedule(exam.id, exam.classId, slots);
    alert('Mock: Examination schedule slots saved and published successfully!');
    router.push('/dashboard/admin/exams');
  };

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-5xl mx-auto">
      {/* Title Header Section */}
      <div className="flex items-center gap-3 border-b border-slate-100 pb-5 dark:border-slate-800">
        <Button
          size="icon"
          variant="ghost"
          onClick={() => router.push('/dashboard/admin/exams')}
          className="h-8 w-8 text-slate-500 hover:text-slate-850 hover:bg-slate-100 dark:text-slate-450 dark:hover:text-white dark:hover:bg-slate-900 rounded-lg shrink-0 cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            Configure Slots Timetable
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Exam: <span className="font-bold text-blue-600 dark:text-blue-400">{exam.title}</span>
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Left Side: Add Slot form */}
        <div className="md:col-span-1 space-y-4">
          <Card className="border-slate-100 bg-white/80 shadow-md backdrop-blur-md dark:border-slate-850 dark:bg-slate-950/80 rounded-3xl">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-550">Add Exam Slot</CardTitle>
              <CardDescription className="text-3xs">Allocate timings for individual subjects.</CardDescription>
            </CardHeader>
            <CardContent className="p-5">
              <form onSubmit={handleAddSlot} className="space-y-4">
                {/* Subject Select */}
                <div className="space-y-1">
                  <label className="text-3xs font-extrabold uppercase text-slate-400 tracking-wider block">Subject</label>
                  <select
                    value={subjectName}
                    onChange={(e) => setSubjectName(e.target.value)}
                    className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200"
                  >
                    {exam.subjects.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Exam Date */}
                <div className="space-y-1">
                  <label className="text-3xs font-extrabold uppercase text-slate-400 tracking-wider block">Exam Date</label>
                  <Input
                    type="date"
                    required
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="text-xs py-2 h-9 border-slate-200 dark:border-slate-850"
                  />
                </div>

                {/* Timings */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-3xs font-extrabold uppercase text-slate-400 tracking-wider block">Start Time</label>
                    <select
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 text-slate-700 dark:text-slate-200"
                    >
                      <option value="09:00 AM">09:00 AM</option>
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="01:00 PM">01:00 PM</option>
                      <option value="02:00 PM">02:00 PM</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-3xs font-extrabold uppercase text-slate-400 tracking-wider block">End Time</label>
                    <select
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 text-slate-700 dark:text-slate-200"
                    >
                      <option value="12:00 PM">12:00 PM</option>
                      <option value="01:00 PM">01:00 PM</option>
                      <option value="04:00 PM">04:00 PM</option>
                      <option value="05:00 PM">05:00 PM</option>
                    </select>
                  </div>
                </div>

                {/* Venue Room */}
                <div className="space-y-1">
                  <label className="text-3xs font-extrabold uppercase text-slate-400 tracking-wider block">Venue Room</label>
                  <select
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 text-slate-700 dark:text-slate-200"
                  >
                    <option value="Main Examination Hall">Main Examination Hall</option>
                    <option value="Physics Lab Hall">Physics Lab Hall</option>
                    <option value="Science Wing Rm 102">Science Wing Rm 102</option>
                    <option value="Seminar Hall B">Seminar Hall B</option>
                  </select>
                </div>

                {/* Invigilator */}
                <div className="space-y-1">
                  <label className="text-3xs font-extrabold uppercase text-slate-400 tracking-wider block">Invigilator</label>
                  <select
                    value={invigilatorName}
                    onChange={(e) => setInvigilatorName(e.target.value)}
                    className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 text-slate-700 dark:text-slate-200"
                  >
                    {teachers.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <Button
                  type="submit"
                  className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-9 shadow-sm gap-1.5 cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Add to Schedule
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Slots Preview List */}
        <div className="md:col-span-2 space-y-4">
          <Card className="border-slate-100 bg-white/80 shadow-md backdrop-blur-md dark:border-slate-850 dark:bg-slate-950/80 rounded-3xl h-full flex flex-col justify-between">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-550">
                  Scheduled Slots Preview
                </CardTitle>
                <CardDescription className="text-3xs">
                  Allocations for {exam.subjects.length} subjects.
                </CardDescription>
              </div>
              <Button
                size="sm"
                onClick={handleSaveAll}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-8 px-4.5 gap-1.5 shadow-sm cursor-pointer"
              >
                <Save className="h-4 w-4" /> Save Schedule
              </Button>
            </CardHeader>
            <CardContent className="p-5 flex-grow overflow-y-auto">
              {slots.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center gap-2">
                  <Info className="h-6 w-6 text-slate-350" />
                  <p className="text-xs text-slate-500 font-semibold">
                    No slots added to the schedule yet. Add slots from the left.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {slots.map((slot, index) => (
                    <div
                      key={`${slot.subjectName}-${index}`}
                      className="p-4 border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-sm text-slate-850 dark:text-slate-150">
                            {slot.subjectName}
                          </h4>
                          <span className="text-[10px] text-slate-400 font-semibold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                            {slot.day}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-2xs text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-blue-500" />
                            {new Date(slot.examDate).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-emerald-500" />
                            {slot.startTime} - {slot.endTime}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-rose-500" />
                            {slot.venue}
                          </span>
                          <span className="flex items-center gap-1">
                            <User className="h-3.5 w-3.5 text-purple-500" />
                            {slot.invigilatorName}
                          </span>
                        </div>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleRemoveSlot(slot.subjectName)}
                        className="h-8 w-8 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg dark:hover:bg-rose-950/20 shrink-0 self-end sm:self-auto cursor-pointer"
                        title="Remove Slot"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
