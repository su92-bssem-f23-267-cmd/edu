import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { StudentResult } from '@/types/exam';
import { ReportCardPreview } from './report-card-preview';
import { X, Check } from 'lucide-react';
import { useReportCardStore } from '@/store/reportCardStore';

interface PrintPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: StudentResult | null;
}

export const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({
  isOpen,
  onClose,
  result,
}) => {
  const { preferences, togglePreference } = useReportCardStore();

  if (!isOpen || !result) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto print:bg-white print:p-0 print:static print:z-0">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.25 }}
          className="relative w-full max-w-4xl bg-slate-100 rounded-3xl border border-slate-200/50 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] dark:bg-slate-900 dark:border-slate-800 print:border-none print:shadow-none print:bg-white print:rounded-none print:max-h-full print:static"
        >
          {/* Header Controls (Screen Only) */}
          <div className="flex justify-between items-center px-6 py-4 bg-white border-b border-slate-200 dark:bg-slate-950 dark:border-slate-855 print:hidden shrink-0">
            <div>
              <span className="text-[10px] font-black text-slate-450 uppercase tracking-widest block leading-none">
                Exam Grade Sheet
              </span>
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-white mt-1.5 leading-none">
                Digital Report Card Viewer
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-105 text-slate-500 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 cursor-pointer focus:outline-none"
              title="Close Panel"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex flex-col lg:flex-row overflow-hidden flex-grow print:block print:overflow-visible">
            {/* Preferences Panel (Screen Only, Desktop Left Column) */}
            <div className="w-full lg:w-64 bg-slate-50 p-6 border-b lg:border-b-0 lg:border-r border-slate-200 dark:bg-slate-950/30 dark:border-slate-855 print:hidden shrink-0 overflow-y-auto">
              <h4 className="text-[10px] font-black text-slate-450 uppercase tracking-widest mb-4">
                Render Options
              </h4>
              <div className="space-y-4">
                {[
                  { key: 'showTeacherSignature', label: 'Teacher Sign-off' },
                  { key: 'showPrincipalSignature', label: 'Principal Stamp' },
                  { key: 'enableBorderDecorations', label: 'Borders & Frames' },
                  { key: 'showClassRank', label: 'Display Class Rank' },
                ].map((pref) => {
                  const active = preferences[pref.key as keyof typeof preferences];
                  return (
                    <button
                      key={pref.key}
                      onClick={() => togglePreference(pref.key as any)}
                      className="flex items-center justify-between w-full text-left p-2.5 rounded-xl border border-slate-200/50 bg-white hover:bg-slate-50 dark:border-slate-850 dark:bg-slate-900 hover:dark:bg-slate-850 text-2xs font-bold text-slate-700 dark:text-slate-350 transition-colors"
                    >
                      <span>{pref.label}</span>
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                          active
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'border-slate-300 dark:border-slate-700 text-transparent'
                        }`}
                      >
                        <Check size={10} className="stroke-[3]" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Print Sheet Scroll Container */}
            <div className="flex-grow p-6 overflow-y-auto print:p-0 print:overflow-visible print:bg-white">
              <ReportCardPreview result={result} />
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default PrintPreviewModal;
