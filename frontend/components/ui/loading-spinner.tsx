import React from 'react';
import { twMerge } from 'tailwind-merge';

interface SpinnerProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LoadingSpinner: React.FC<SpinnerProps> = ({ className, size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-16 h-16 border-4',
  };

  return (
    <div className="flex items-center justify-center p-4">
      <div
        className={twMerge(
          'border-primary-blue border-t-transparent rounded-full animate-spin',
          sizeClasses[size],
          className
        )}
      />
    </div>
  );
};

export default LoadingSpinner;
