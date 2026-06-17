import React, { useState } from 'react';
import { FAQItem } from '../../types/settings';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FAQAccordionProps {
  items: FAQItem[];
}

export const FAQAccordion: React.FC<FAQAccordionProps> = ({ items }) => {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggleOpen = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className="border border-slate-100 dark:border-slate-800 rounded-2xl bg-white/60 dark:bg-slate-950/20 overflow-hidden transition-all shadow-2xs"
          >
            <button
              onClick={() => toggleOpen(item.id)}
              className="w-full flex items-center justify-between p-4 text-xs font-bold text-slate-850 dark:text-slate-200 focus:outline-none cursor-pointer text-left"
            >
              <span className="flex items-center gap-2">
                <HelpCircle size={14} className="text-primary-blue dark:text-neon-blue shrink-0" />
                {item.question}
              </span>
              <motion.span
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                className="text-slate-400 shrink-0"
              >
                <ChevronDown size={15} />
              </motion.span>
            </button>
            
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                >
                  <div className="px-4 pb-4 pt-1 text-[11px] text-slate-650 dark:text-slate-400 border-t border-slate-50 dark:border-slate-850/30 leading-relaxed font-semibold">
                    {item.answer}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

export default FAQAccordion;
