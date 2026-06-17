'use client';

import React from 'react';
import { FeedbackForm } from '@/components/feedback/feedback-form';
import { useFeedbackStore } from '@/store/feedbackStore';
import { MessageSquare, Star, Clock } from 'lucide-react';

export default function FeedbackPage() {
  const { feedbacks } = useFeedbackStore();

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-4xl mx-auto">
      {/* Title Header */}
      <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          User Feedback & Suggestions
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Share your feedback, rate your experience, or report issues.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Left 2 columns: Feedback Form */}
        <div className="md:col-span-2">
          <FeedbackForm />
        </div>

        {/* Right 1 column: Recent Feedback Timeline */}
        <div className="glass-panel dark:glass-panel-dark rounded-3xl p-6 space-y-5 h-fit shadow-sm">
          <div>
            <h3 className="font-extrabold text-xs uppercase text-slate-450 tracking-wider flex items-center gap-1.5 leading-none">
              <Clock size={12} /> Recent Reviews
            </h3>
            <p className="text-3xs text-slate-500 mt-1 leading-normal">Community feedback logs shared by system users.</p>
          </div>

          <hr className="border-slate-100 dark:border-slate-800/80" />

          <div className="space-y-3">
            {feedbacks.map((fb) => (
              <div
                key={fb.id}
                className="p-3 border border-slate-100 dark:border-slate-800/80 rounded-2xl bg-slate-50/20 dark:bg-slate-950/20 text-2xs space-y-1.5"
              >
                <div className="flex justify-between items-center gap-2">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 truncate leading-none">{fb.userName}</h4>
                  <span className="text-[9px] font-black uppercase text-slate-400 leading-none shrink-0">{fb.userRole}</span>
                </div>
                
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={10}
                      className={i < fb.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-350 dark:text-slate-700'}
                    />
                  ))}
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-450 ml-1 leading-none">{fb.category}</span>
                </div>

                <p className="text-3xs text-slate-500 dark:text-slate-450 leading-relaxed font-semibold italic">
                  "{fb.description}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
