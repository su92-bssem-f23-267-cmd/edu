import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { Exam, ExamType, ExamStatus } from '@/types/exam';
import { useClassStore } from '@/store/classStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ExamFormProps {
  initialData?: Exam;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

const examSchema = zod.object({
  title: zod.string().min(3, { message: 'Title must be at least 3 characters.' }),
  academicSession: zod.string().min(9, { message: 'Session format should be e.g. 2025-2026.' }),
  classId: zod.string().min(1, { message: 'Please select a class.' }),
  section: zod.string().min(1, { message: 'Section is required.' }),
  subjects: zod.string().min(1, { message: 'Subjects (comma-separated) are required.' }),
  examType: zod.enum(['Monthly Test', 'Mid-Term', 'Final Exam', 'Quiz', 'Unit Test'] as const),
  startDate: zod.string().min(10, { message: 'Please specify a valid start date.' }),
  endDate: zod.string().min(10, { message: 'Please specify a valid end date.' }),
  description: zod.string().optional(),
  status: zod.enum(['Draft', 'Scheduled', 'Ongoing', 'Completed', 'Published'] as const),
});

type ExamFormValues = zod.infer<typeof examSchema>;

export const ExamForm: React.FC<ExamFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
}) => {
  const { classes } = useClassStore();

  const formattedSubjects = initialData?.subjects.join(', ') || '';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ExamFormValues>({
    resolver: zodResolver(examSchema),
    defaultValues: {
      title: initialData?.title || '',
      academicSession: initialData?.academicSession || '2025-2026',
      classId: initialData?.classId || 'class_1',
      section: initialData?.section || 'A',
      subjects: formattedSubjects,
      examType: initialData?.examType || 'Monthly Test',
      startDate: initialData?.startDate || '',
      endDate: initialData?.endDate || '',
      description: initialData?.description || '',
      status: initialData?.status || 'Draft',
    },
  });

  const handleFormSubmit = (data: ExamFormValues) => {
    // Convert subjects string back to an array
    const subjectList = data.subjects
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s !== '');

    const payload = {
      ...data,
      subjects: subjectList,
    };

    onSubmit(payload);
  };

  const handleClassChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const classId = e.target.value;
    setValue('classId', classId);
    const matchedClass = classes.find((c) => c.id === classId);
    if (matchedClass) {
      setValue('section', matchedClass.section);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      {/* Title */}
      <div className="space-y-1">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Exam Title</label>
        <Input
          required
          placeholder="e.g. Mid-Term Examinations 2026"
          className="text-xs py-2.5 h-10 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-semibold"
          {...register('title')}
        />
        {errors.title && <p className="text-[10px] text-red-500 font-semibold">{errors.title.message}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Academic Session */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Academic Session</label>
          <Input
            required
            placeholder="e.g. 2025-2026"
            className="text-xs py-2.5 h-10 border-slate-200 dark:border-slate-800 font-semibold"
            {...register('academicSession')}
          />
          {errors.academicSession && <p className="text-[10px] text-red-500 font-semibold">{errors.academicSession.message}</p>}
        </div>

        {/* Class Selection */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Target Class</label>
          <select
            className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200"
            onChange={handleClassChange}
            defaultValue={initialData?.classId || 'class_1'}
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.section})
              </option>
            ))}
          </select>
        </div>

        {/* Section */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Section</label>
          <Input
            required
            placeholder="A"
            className="text-xs py-2.5 h-10 border-slate-200 dark:border-slate-800 font-semibold"
            {...register('section')}
          />
          {errors.section && <p className="text-[10px] text-red-500 font-semibold">{errors.section.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Exam Type */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Exam Type</label>
          <select
            className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200"
            {...register('examType')}
          >
            <option value="Monthly Test">Monthly Test</option>
            <option value="Mid-Term">Mid-Term</option>
            <option value="Final Exam">Final Exam</option>
            <option value="Quiz">Quiz</option>
            <option value="Unit Test">Unit Test</option>
          </select>
        </div>

        {/* Status */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Initial Status</label>
          <select
            className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200"
            {...register('status')}
          >
            <option value="Draft">Draft</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
            <option value="Published">Published</option>
          </select>
        </div>
      </div>

      {/* Subjects */}
      <div className="space-y-1">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
          Included Subjects (Comma separated list)
        </label>
        <Input
          required
          placeholder="e.g. Algebra, Physics, Chemistry"
          className="text-xs py-2.5 h-10 border-slate-200 dark:border-slate-800 font-semibold"
          {...register('subjects')}
        />
        {errors.subjects && <p className="text-[10px] text-red-500 font-semibold">{errors.subjects.message}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Start Date */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Start Date</label>
          <Input
            type="date"
            className="text-xs py-2.5 h-10 border-slate-200 dark:border-slate-800 font-semibold"
            {...register('startDate')}
          />
          {errors.startDate && <p className="text-[10px] text-red-500 font-semibold">{errors.startDate.message}</p>}
        </div>

        {/* End Date */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">End Date</label>
          <Input
            type="date"
            className="text-xs py-2.5 h-10 border-slate-200 dark:border-slate-800 font-semibold"
            {...register('endDate')}
          />
          {errors.endDate && <p className="text-[10px] text-red-500 font-semibold">{errors.endDate.message}</p>}
        </div>
      </div>

      {/* Description */}
      <div className="space-y-1">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Description</label>
        <textarea
          rows={3}
          placeholder="Brief details regarding topics, syllabus rules or dates..."
          className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200 leading-normal"
          {...register('description')}
        />
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="text-xs h-9 px-4 border-slate-200 hover:bg-slate-50 text-slate-650 dark:border-slate-800 dark:text-slate-350 dark:hover:bg-slate-900"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          isLoading={isSubmitting}
          className="text-xs h-9 px-5 bg-primary-blue hover:bg-blue-700 text-white"
        >
          {initialData ? 'Save Changes' : 'Create Exam'}
        </Button>
      </div>
    </form>
  );
};
export default ExamForm;
