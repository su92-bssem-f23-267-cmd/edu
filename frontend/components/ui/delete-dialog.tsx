'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

interface DeleteDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  loading?: boolean;
}

export const DeleteDialog: React.FC<DeleteDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Delete Confirmation',
  description = 'Are you sure you want to permanently delete this record? This action cannot be undone and all associated data will be removed.',
  loading = false,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            {/* Dialog Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-slate-200 w-full max-w-md rounded-[24px] shadow-2xl p-6 relative overflow-hidden"
            >
              {/* Close Icon button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-650 transition-colors focus:outline-none cursor-pointer"
                disabled={loading}
              >
                <X size={15} />
              </button>

              {/* Warning Content */}
              <div className="flex gap-4 items-start mt-2">
                <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-650 flex items-center justify-center shrink-0 shadow-inner">
                  <AlertTriangle size={22} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-base font-black text-slate-900 tracking-tight leading-none">
                    {title}
                  </h3>
                  <p className="text-xs font-semibold text-slate-450 leading-relaxed pt-1">
                    {description}
                  </p>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex gap-3 mt-8 justify-end border-t border-slate-100 pt-4">
                <button
                  onClick={onClose}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-600 transition-colors focus:outline-none cursor-pointer"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  onClick={onConfirm}
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-red-500/10 cursor-pointer focus:outline-none flex items-center gap-1.5"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : (
                    'Confirm Delete'
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default DeleteDialog;
