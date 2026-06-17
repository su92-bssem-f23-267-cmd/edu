import React from 'react';
import { Button } from './button';
import { AlertTriangle, RefreshCcw } from 'lucide-react';
import { motion } from 'framer-motion';

interface ErrorFallbackProps {
  error?: Error;
  resetErrorBoundary?: () => void;
}

export const ErrorFallback: React.FC<ErrorFallbackProps> = ({
  error,
  resetErrorBoundary,
}) => {
  const handleReload = () => {
    if (resetErrorBoundary) {
      resetErrorBoundary();
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-slate-50 dark:bg-slate-950">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl text-center space-y-5"
      >
        <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-950/20 flex items-center justify-center mx-auto text-red-500 shadow-inner">
          <AlertTriangle size={36} />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Something went wrong</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            An unexpected error occurred in this module. We have logged this diagnostic event and our operations team has been notified.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50/50 dark:bg-red-950/10 border border-red-100/30 rounded-xl text-left overflow-x-auto">
            <code className="text-[10px] font-mono text-red-600 dark:text-red-400 break-all">
              {error.name}: {error.message}
            </code>
          </div>
        )}

        <div className="pt-2">
          <Button
            onClick={handleReload}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-10 px-4 shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCcw size={14} className="animate-spin-slow" />
            Try Again
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default ErrorFallback;
