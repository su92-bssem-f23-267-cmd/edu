import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { RatingSelector } from './rating-selector';
import { useFeedbackStore } from '../../store/feedbackStore';
import { useAuthStore } from '../../store/authStore';
import { MessageSquare, Upload, CheckCircle, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const feedbackSchema = zod.object({
  category: zod.enum(['Bug Report', 'Feature Request', 'Usability', 'General Suggestion'] as const),
  rating: zod.number().min(1, { message: 'Please provide an experience rating.' }).max(5),
  description: zod.string().min(10, { message: 'Description must contain at least 10 characters.' }),
  screenshotName: zod.string().optional(),
});

type FeedbackFormValues = zod.infer<typeof feedbackSchema>;

export const FeedbackForm: React.FC = () => {
  const { addFeedback } = useFeedbackStore();
  const { user } = useAuthStore();
  const [screenshotName, setScreenshotName] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema) as any,
    defaultValues: {
      category: 'General Suggestion',
      rating: 0,
      description: '',
      screenshotName: '',
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setScreenshotName(file.name);
      setValue('screenshotName', file.name);
      toast.success(`Mock screenshot file "${file.name}" uploaded successfully.`);
    }
  };

  const onSubmit = async (data: FeedbackFormValues) => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    addFeedback({
      userName: user?.name || 'Anonymous User',
      userRole: user?.role || 'STUDENT',
      category: data.category,
      rating: data.rating,
      description: data.description,
      screenshotUrl: data.screenshotName ? `/uploads/mock_${data.screenshotName}` : undefined,
    });
    
    toast.success('Thank you! Your feedback has been submitted successfully.');
    reset();
    setScreenshotName(null);
  };

  return (
    <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 md:p-8 space-y-6">
      <div>
        <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <MessageSquare size={16} className="text-primary-blue shrink-0" />
          Submit Feedback
        </h3>
        <p className="text-3xs text-slate-450 dark:text-slate-500 mt-0.5">We review feedback logs daily to improve tuition services.</p>
      </div>

      <hr className="border-slate-100 dark:border-slate-800/80" />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-xl">
        {/* Category */}
        <div className="space-y-1">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Feedback Category</label>
          <select
            className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200"
            {...register('category')}
          >
            <option value="General Suggestion">General Suggestion</option>
            <option value="Bug Report">Bug Report (Submit issue details)</option>
            <option value="Feature Request">Feature Request</option>
            <option value="Usability">Usability Feedback</option>
          </select>
        </div>

        {/* Rating */}
        <div className="space-y-1.5 pt-1">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Rate Experience</label>
          <Controller
            control={control}
            name="rating"
            render={({ field }) => (
              <RatingSelector value={field.value} onChange={field.onChange} />
            )}
          />
          {errors.rating && <p className="text-[10px] text-red-500 font-semibold">{errors.rating.message}</p>}
        </div>

        {/* Description */}
        <div className="space-y-1">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Detailed Description</label>
          <textarea
            required
            rows={4}
            placeholder="Help us improve. Detail the issue, feature request, or suggestion..."
            className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200 leading-normal"
            {...register('description')}
          />
          {errors.description && <p className="text-[10px] text-red-500 font-semibold">{errors.description.message}</p>}
        </div>

        {/* Screenshot Upload Simulation */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Attach Screenshot (Optional)</label>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950 text-xs font-bold text-slate-650 dark:text-slate-350 hover:bg-slate-50/50 cursor-pointer shadow-2xs">
              <Upload size={14} />
              Choose File
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            {screenshotName ? (
              <span className="flex items-center gap-1 text-[11px] text-slate-550 dark:text-slate-300 font-bold truncate max-w-xs">
                <ImageIcon size={13} className="text-slate-400 shrink-0" />
                {screenshotName}
              </span>
            ) : (
              <span className="text-[10px] text-slate-400">No file selected (simulation upload)</span>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
          <Button
            type="submit"
            isLoading={isSubmitting}
            className="bg-primary-blue hover:bg-blue-700 text-white font-semibold text-xs h-9 px-5 shadow-sm rounded-xl cursor-pointer"
          >
            Submit Feedback
          </Button>
        </div>
      </form>
    </div>
  );
};

export default FeedbackForm;
