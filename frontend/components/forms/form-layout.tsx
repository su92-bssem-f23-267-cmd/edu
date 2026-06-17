'use client';

import React from 'react';
import { twMerge } from 'tailwind-merge';
import { motion } from 'framer-motion';

interface FormSectionProps {
  title: string;
  children: React.ReactNode;
  description?: string;
  className?: string;
}

export const FormSection: React.FC<FormSectionProps> = ({
  title,
  children,
  description,
  className,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={twMerge(
        'bg-white p-6 border border-slate-200/80 rounded-3xl shadow-sm relative overflow-hidden space-y-4',
        className
      )}
    >
      <div className="border-b border-slate-100 pb-3">
        <h3 className="text-xs font-black text-slate-900 tracking-tight uppercase leading-none">
          {title}
        </h3>
        {description && (
          <p className="text-[10px] text-slate-400 font-semibold mt-1">
            {description}
          </p>
        )}
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        {children}
      </div>
    </motion.div>
  );
};

export default FormSection;
