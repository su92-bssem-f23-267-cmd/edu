'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  MoreVertical, 
  Filter, 
  Inbox,
  Eye,
  Edit,
  Trash2
} from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import { motion, AnimatePresence } from 'framer-motion';

// --- Types ---
export interface Column<T> {
  header: string;
  accessorKey: keyof T | string;
  render?: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  mobileRender?: (row: T) => React.ReactNode;
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
  actions?: {
    onView?: (row: T) => void;
    onEdit?: (row: T) => void;
    onDelete?: (row: T) => void;
  };
}

export const StatusBadge: React.FC<{ status?: 'Active' | 'Inactive' | string }> = ({ status }) => {
  const cleanStatus = status || 'Active';
  const isActive = cleanStatus.toLowerCase() === 'active';
  return (
    <span
      className={twMerge(
        'px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg border inline-flex items-center gap-1.5 shadow-sm',
        isActive
          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
          : 'bg-slate-100 text-slate-600 border-slate-200'
      )}
    >
      <span className={twMerge('w-1.5 h-1.5 rounded-full shrink-0', isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400')} />
      {cleanStatus}
    </span>
  );
};

// --- ActionDropdown Component ---
export const ActionDropdown: React.FC<{
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}> = ({ onView, onEdit, onDelete }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className="p-1.5 rounded-xl hover:bg-slate-100 border border-slate-200/50 transition-colors focus:outline-none cursor-pointer"
        aria-label="Actions menu"
      >
        <MoreVertical size={14} className="text-slate-500" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 5 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, y: 5 }}
            transition={{ duration: 0.1 }}
            className="absolute right-0 mt-1.5 w-36 bg-white/95 backdrop-blur-md border border-slate-150 rounded-xl shadow-xl z-30 p-1 origin-top-right text-xs text-left"
          >
            {onView && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(false);
                  onView();
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-slate-50 rounded-lg text-slate-700 hover:text-slate-900 font-bold transition-colors cursor-pointer"
              >
                <Eye size={12} className="text-slate-400" /> View Details
              </button>
            )}
            {onEdit && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(false);
                  onEdit();
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-slate-50 rounded-lg text-slate-700 hover:text-slate-900 font-bold transition-colors cursor-pointer"
              >
                <Edit size={12} className="text-slate-400" /> Edit Record
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(false);
                  onDelete();
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-red-50 text-red-650 hover:text-red-700 rounded-lg font-bold transition-colors cursor-pointer"
              >
                <Trash2 size={12} className="text-red-400" /> Delete
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Generic DataTable Component ---
export function DataTable<T extends { id: string }>({
  data,
  columns,
  mobileRender,
  onRowClick,
  emptyMessage = 'No matching records found.',
  actions,
}: DataTableProps<T>) {
  return (
    <div className="w-full">
      {/* Desktop View (Table Layout) */}
      <div className="hidden md:block overflow-x-auto border border-slate-200/80 rounded-2xl bg-white shadow-sm">
        <table className="w-full border-collapse text-left text-xs font-semibold text-slate-650">
          <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-400">
            <tr>
              {columns.map((col, index) => (
                <th key={index} className="px-6 py-4">
                  {col.header}
                </th>
              ))}
              {(actions?.onView || actions?.onEdit || actions?.onDelete) && (
                <th className="px-6 py-4 text-right">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.length > 0 ? (
              data.map((row) => (
                <motion.tr
                  key={row.id}
                  whileHover={{ backgroundColor: 'rgba(248, 250, 252, 0.5)' }}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={twMerge(
                    'transition-colors duration-250',
                    onRowClick && 'cursor-pointer'
                  )}
                >
                  {columns.map((col, cIndex) => {
                    const value = row[col.accessorKey as keyof T];
                    return (
                      <td key={cIndex} className="px-6 py-4 align-middle">
                        {col.render ? (
                          col.render(row)
                        ) : typeof value === 'string' || typeof value === 'number' ? (
                          <span className="text-slate-800 text-xs font-bold leading-none">
                            {value}
                          </span>
                        ) : (
                          null
                        )}
                      </td>
                    );
                  })}
                  {(actions?.onView || actions?.onEdit || actions?.onDelete) && (
                    <td className="px-6 py-4 text-right align-middle" onClick={(e) => e.stopPropagation()}>
                      <ActionDropdown
                        onView={actions.onView ? () => actions.onView!(row) : undefined}
                        onEdit={actions.onEdit ? () => actions.onEdit!(row) : undefined}
                        onDelete={actions.onDelete ? () => actions.onDelete!(row) : undefined}
                      />
                    </td>
                  )}
                </motion.tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length + 1} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <Inbox size={32} className="text-slate-300 mb-2" />
                    <p className="text-slate-400 font-semibold">{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile View (Card List substitution, screen < 768px) */}
      <div className="block md:hidden space-y-4">
        {data.length > 0 ? (
          data.map((row) => (
            <motion.div
              key={row.id}
              whileTap={{ scale: 0.99 }}
              onClick={() => onRowClick && onRowClick(row)}
              className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm relative overflow-hidden"
            >
              {/* Optional Actions Menu Button top right */}
              {(actions?.onView || actions?.onEdit || actions?.onDelete) && (
                <div className="absolute top-4 right-4" onClick={(e) => e.stopPropagation()}>
                  <ActionDropdown
                    onView={actions.onView ? () => actions.onView!(row) : undefined}
                    onEdit={actions.onEdit ? () => actions.onEdit!(row) : undefined}
                    onDelete={actions.onDelete ? () => actions.onDelete!(row) : undefined}
                  />
                </div>
              )}

              {/* Renders custom mobile cards templates */}
              {mobileRender ? (
                mobileRender(row)
              ) : (
                <div className="space-y-2.5">
                  {columns.map((col, index) => {
                    const value = row[col.accessorKey as keyof T];
                    return (
                      <div key={index} className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-400">{col.header}:</span>
                        <span className="text-slate-800 font-bold">
                          {col.render ? col.render(row) : String(value)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          ))
        ) : (
          <div className="p-8 text-center bg-white border border-dashed border-slate-200 rounded-2xl">
            <Inbox size={32} className="text-slate-350 mx-auto mb-2" />
            <p className="text-xs text-slate-400 font-semibold">{emptyMessage}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// --- SearchBar Component ---
export const SearchBar: React.FC<{
  value: string;
  onChange: (query: string) => void;
  placeholder?: string;
}> = ({ value, onChange, placeholder = 'Search...' }) => {
  return (
    <div className="relative w-full md:w-80">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-primary-blue focus:bg-white rounded-xl text-xs font-semibold outline-none transition-all duration-300 text-slate-900 placeholder:text-slate-400 focus:shadow-sm"
      />
      <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
    </div>
  );
};

// --- FilterDropdown Component ---
export const FilterDropdown: React.FC<{
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (val: string) => void;
}> = ({ label, value, options, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const activeLabel = options.find((opt) => opt.value === value)?.label || value;

  return (
    <div className="relative" ref={filterRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={twMerge(
          "px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white/80 hover:bg-slate-50 text-xs font-extrabold text-slate-600 hover:text-slate-800 transition-all flex items-center gap-2 focus:outline-none cursor-pointer",
          isOpen && "bg-slate-100 border-slate-350"
        )}
      >
        <Filter size={13} className="text-slate-400" />
        <span>
          {label}: <strong className="text-slate-900 font-extrabold">{activeLabel}</strong>
        </span>
        <ChevronDown size={12} className="text-slate-400 shrink-0" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 5 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, y: 5 }}
            transition={{ duration: 0.1 }}
            className="absolute left-0 mt-1.5 w-48 bg-white border border-slate-150 rounded-xl shadow-xl z-20 p-1 origin-top-left text-xs"
          >
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={twMerge(
                  "w-full text-left px-3 py-2 rounded-lg font-bold transition-all transition-colors cursor-pointer",
                  value === opt.value 
                    ? "bg-primary-blue text-white" 
                    : "text-slate-650 hover:bg-slate-55"
                )}
              >
                {opt.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- TableToolbar Component ---
interface TableToolbarProps {
  children: React.ReactNode;
  className?: string;
}

export const TableToolbar: React.FC<TableToolbarProps> = ({ children, className }) => {
  return (
    <div className={twMerge('flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-4 border border-slate-200/80 rounded-2xl shadow-sm mb-6', className)}>
      {children}
    </div>
  );
};

// --- PaginationControls Component ---
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems: number;
  itemsPerPage: number;
}

export const PaginationControls: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  itemsPerPage,
}) => {
  if (totalPages <= 1) return null;

  const startIdx = (currentPage - 1) * itemsPerPage + 1;
  const endIdx = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-t border-slate-200/60 pt-6 mt-6 text-xs font-semibold text-slate-500">
      <div>
        Showing <span className="text-slate-800 font-extrabold">{startIdx}-{endIdx}</span> of <span className="text-slate-800 font-extrabold">{totalItems}</span> records
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 bg-white disabled:opacity-40 disabled:hover:bg-white text-slate-600 transition-colors focus:outline-none cursor-pointer"
          title="Previous Page"
        >
          <ChevronLeft size={14} />
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={twMerge(
              'w-8 h-8 flex items-center justify-center rounded-xl text-xs font-black transition-colors focus:outline-none cursor-pointer',
              currentPage === p
                ? 'bg-primary-blue text-white shadow-md shadow-blue-500/10'
                : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
            )}
          >
            {p}
          </button>
        ))}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 bg-white disabled:opacity-40 disabled:hover:bg-white text-slate-600 transition-colors focus:outline-none cursor-pointer"
          title="Next Page"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};
export default DataTable;
