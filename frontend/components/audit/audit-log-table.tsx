import React from 'react';
import { useAuditLogStore } from '../../store/auditLogStore';
import { Search, SlidersHorizontal, AlertCircle, CheckCircle, X, ShieldAlert, Cpu } from 'lucide-react';
import { Input } from '../ui/input';
import { motion } from 'framer-motion';

export const AuditLogTable: React.FC = () => {
  const {
    logs,
    searchQuery,
    filterModule,
    filterStatus,
    setSearchQuery,
    setFilterModule,
    setFilterStatus,
  } = useAuditLogStore();

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.userEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.ipAddress.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesModule = filterModule === 'all' || log.module === filterModule;
    const matchesStatus = filterStatus === 'all' || log.status === filterStatus;
    
    return matchesSearch && matchesModule && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between p-4 rounded-2xl border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
        <div className="relative w-full md:max-w-xs">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <Input
            placeholder="Search audit actions, emails, IPs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 text-xs h-9 border-slate-200 dark:border-slate-800 focus:ring-primary-blue text-slate-800 dark:text-white font-semibold"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters:</span>
          </div>

          {/* Module Selector */}
          <select
            value={filterModule}
            onChange={(e) => setFilterModule(e.target.value)}
            className="py-1.5 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <option value="all">All Modules</option>
            <option value="Academic">Academic</option>
            <option value="Attendance">Attendance</option>
            <option value="Timetable">Timetable</option>
            <option value="Examination">Examination</option>
            <option value="Settings">Settings</option>
            <option value="Auth">Auth</option>
          </select>

          {/* Status Selector */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="py-1.5 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="Success">Success</option>
            <option value="Failure">Failure</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="border border-slate-100 dark:border-slate-850 bg-white/70 dark:bg-slate-950/70 rounded-3xl overflow-hidden shadow-sm backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/40 text-[10px] font-black uppercase text-slate-450 dark:text-slate-400 tracking-wider border-b border-slate-100 dark:border-slate-800/80">
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Action Log</th>
                <th className="px-5 py-3.5">Module</th>
                <th className="px-5 py-3.5">Timestamp</th>
                <th className="px-5 py-3.5">IP Address</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500 font-semibold">
                    No matching activity logs found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="border-b border-slate-100/60 dark:border-slate-800/60 hover:bg-slate-50/30 dark:hover:bg-slate-900/10 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="leading-tight">
                        <p className="font-bold text-slate-800 dark:text-slate-200">{log.userName}</p>
                        <span className="text-[10px] text-slate-400 block mt-0.5">{log.userEmail} ({log.role})</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-700 dark:text-slate-300">
                      {log.action}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200/20">
                        {log.module}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[10px] text-slate-450 dark:text-slate-400 font-medium">
                      {new Date(log.timestamp).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[10px] text-slate-450 dark:text-slate-400 font-semibold">
                      {log.ipAddress}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border ${
                          log.status === 'Success'
                            ? 'bg-emerald-50 text-emerald-600 border-emerald-100/30 dark:bg-emerald-950/20 dark:text-emerald-450 dark:border-emerald-900/30'
                            : 'bg-red-50 text-red-600 border-red-100/30 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30'
                        }`}
                      >
                        {log.status === 'Success' ? <CheckCircle size={10} /> : <ShieldAlert size={10} />}
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AuditLogTable;
