import React from 'react';
import { Inbox } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import { PrimaryButton } from './button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onActionClick?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onActionClick,
  className,
}) => {
  return (
    <div
      className={twMerge(
        'flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-200 rounded-2xl bg-white max-w-md mx-auto',
        className
      )}
    >
      <div className="w-12 h-12 rounded-xl bg-blue-50 text-primary-blue flex items-center justify-center mb-4">
        <Inbox size={24} />
      </div>
      <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      <p className="text-sm text-slate-500 mt-2 mb-6 leading-relaxed">
        {description}
      </p>
      {actionLabel && onActionClick && (
        <PrimaryButton onClick={onActionClick} className="w-auto px-6 py-2.5">
          {actionLabel}
        </PrimaryButton>
      )}
    </div>
  );
};

export default EmptyState;
