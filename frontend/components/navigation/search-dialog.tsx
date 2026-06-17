import React, { useEffect, useRef, useState } from 'react';
import { useSearchStore, SearchItem } from '../../store/searchStore';
import { useAuthStore } from '../../store/authStore';
import { Search, X, History, Clock, FileText, CornerDownLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { SearchResultCard } from './search-result-card';

export const SearchDialog: React.FC = () => {
  const {
    isOpen,
    searchQuery,
    recentSearches,
    setOpen,
    setSearchQuery,
    addRecentSearch,
    clearRecent,
    getResultsForRole,
  } = useSearchStore();

  const { user } = useAuthStore();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const results = user ? getResultsForRole(user.role) : [];

  // Toggle search box on Command + K / Control + K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(!isOpen);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setOpen]);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Handle arrow key navigation
  useEffect(() => {
    if (!isOpen || results.length === 0) return;
    
    const handleKeys = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % results.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const selected = results[selectedIndex];
        if (selected) {
          handleSelect(selected);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, [isOpen, results, selectedIndex]);

  const handleSelect = (item: SearchItem) => {
    addRecentSearch(searchQuery || item.title);
    setOpen(false);
    setSearchQuery('');
    
    // Smooth route redirect or anchor scroll
    if (item.href.startsWith('#')) {
      const element = document.getElementById(item.href.substring(1));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.location.hash = item.href;
      }
    } else {
      window.location.href = item.href;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
          />

          {/* Dialog Container */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: -20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: -20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col max-h-[70vh] overflow-hidden z-10"
          >
            {/* Input Header */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-800/80">
              <Search className="text-slate-400 dark:text-slate-500 shrink-0" size={18} />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search students, staff, classes, help articles..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                className="flex-grow bg-transparent text-xs font-semibold text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-slate-400 hover:text-slate-650 focus:outline-none cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-[9px] font-black text-slate-400 tracking-wider">
                ESC
              </kbd>
            </div>

            {/* Results / Suggestions list */}
            <div className="flex-grow overflow-y-auto p-3 space-y-4">
              {searchQuery === '' ? (
                /* Recent searches and defaults suggestions */
                <div className="space-y-4">
                  {recentSearches.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between px-2 text-[10px] font-black uppercase text-slate-450 tracking-wider select-none">
                        <span className="flex items-center gap-1.5"><History size={11} /> Recent Searches</span>
                        <button
                          onClick={clearRecent}
                          className="hover:text-red-500 lowercase font-bold cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                      <div className="space-y-0.5">
                        {recentSearches.map((term) => (
                          <button
                            key={term}
                            onClick={() => setSearchQuery(term)}
                            className="flex items-center gap-3 w-full px-2.5 py-2 text-xs font-semibold text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-950/40 rounded-xl text-left cursor-pointer"
                          >
                            <Clock size={12} className="text-slate-400" />
                            <span>{term}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="space-y-1.5">
                    <div className="px-2 text-[10px] font-black uppercase text-slate-450 tracking-wider select-none flex items-center gap-1.5">
                      <FileText size={11} /> Recommended Links
                    </div>
                    <div className="space-y-0.5">
                      <button
                        onClick={() => { setOpen(false); window.location.href = '/dashboard/profile'; }}
                        className="flex items-center gap-3 w-full px-2.5 py-2 text-xs font-semibold text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-950/40 rounded-xl text-left cursor-pointer"
                      >
                        <div className="w-5 h-5 rounded-md bg-blue-50 dark:bg-blue-950/45 flex items-center justify-center text-[10px] font-bold text-primary-blue dark:text-neon-blue shrink-0">P</div>
                        <span>My Personal Profile</span>
                      </button>
                      <button
                        onClick={() => { setOpen(false); window.location.href = '/dashboard/settings'; }}
                        className="flex items-center gap-3 w-full px-2.5 py-2 text-xs font-semibold text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-950/40 rounded-xl text-left cursor-pointer"
                      >
                        <div className="w-5 h-5 rounded-md bg-purple-50 dark:bg-purple-950/45 flex items-center justify-center text-[10px] font-bold text-purple-650 dark:text-purple-400 shrink-0">S</div>
                        <span>System Settings Console</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : results.length === 0 ? (
                /* Empty results screen */
                <div className="text-center py-10 space-y-2">
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">No results found for "{searchQuery}"</p>
                  <p className="text-[10px] text-slate-450 max-w-xs mx-auto">Verify the search query is spelled correctly or search another index tag.</p>
                </div>
              ) : (
                /* Search Matches */
                <div className="space-y-1">
                  <div className="px-2 text-[10px] font-black uppercase text-slate-450 tracking-wider select-none mb-1.5">
                    Results Matching ({results.length})
                  </div>
                  {results.map((item, index) => {
                    const isSelected = index === selectedIndex;
                    return (
                      <SearchResultCard
                        key={item.id}
                        item={item}
                        isSelected={isSelected}
                        onClick={() => handleSelect(item)}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {/* Modal Keyboard Footer bar */}
            <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 flex items-center justify-between text-[9px] font-bold text-slate-450 select-none">
              <div className="flex gap-4">
                <span className="flex items-center gap-1"><span className="px-1 py-0.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-sm">↑↓</span> Navigate</span>
                <span className="flex items-center gap-1"><span className="px-1 py-0.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-sm flex items-center"><CornerDownLeft size={8} /></span> Select</span>
              </div>
              <span>EduPulse Search Console</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SearchDialog;
