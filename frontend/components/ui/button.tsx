'use client';

import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { twMerge } from 'tailwind-merge';

export interface ButtonProps extends HTMLMotionProps<'button'> {
  isLoading?: boolean;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'xs' | 'lg' | 'icon';
}

export const Button: React.FC<ButtonProps> = ({
  children,
  className,
  isLoading,
  disabled,
  variant = 'default',
  size = 'default',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none rounded-xl gap-2';
  
  const variants = {
    default: 'text-white bg-primary-blue hover:bg-blue-700 shadow-lg shadow-blue-500/20 active:bg-blue-800',
    secondary: 'text-primary-blue bg-white border border-blue-200 hover:bg-slate-50 shadow-sm',
    outline: 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:hover:bg-slate-900 dark:text-slate-300',
    ghost: 'hover:bg-slate-50 text-slate-600 dark:hover:bg-slate-900 dark:text-slate-400 bg-transparent',
    destructive: 'bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-500/20',
    link: 'text-primary-blue underline-offset-4 hover:underline bg-transparent'
  };

  const sizes = {
    default: 'py-2.5 px-4 text-sm',
    sm: 'py-1.5 px-3 text-xs rounded-lg',
    xs: 'py-1 px-2 text-2xs rounded-md',
    lg: 'py-3 px-6 text-base rounded-2xl',
    icon: 'h-9 w-9 p-0 flex items-center justify-center'
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02, translateY: -1 }}
      whileTap={{ scale: 0.98 }}
      disabled={disabled || isLoading}
      className={twMerge(
        baseStyles,
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {isLoading ? (
        <span className={twMerge(
          "w-5 h-5 border-2 border-t-transparent rounded-full animate-spin",
          variant === 'default' || variant === 'destructive' ? "border-white" : "border-primary-blue"
        )}></span>
      ) : (
        children
      )}
    </motion.button>
  );
};

// Keep backwards compatibility for PrimaryButton and SecondaryButton
export const PrimaryButton: React.FC<ButtonProps> = ({ className, ...props }) => {
  return <Button className={twMerge('w-full py-3 px-4 text-sm rounded-xl', className)} variant="default" {...props} />;
};

export const SecondaryButton: React.FC<ButtonProps> = ({ className, ...props }) => {
  return <Button className={twMerge('w-full py-3 px-4 text-sm rounded-xl', className)} variant="secondary" {...props} />;
};

export default Button;
