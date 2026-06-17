import React from 'react';
import { StudentResult } from '@/types/exam';
import { GradeBadge } from './grade-badge';
import { GraduationCap, Printer } from 'lucide-react';
import { useReportCardStore } from '@/store/reportCardStore';
import { cn } from '@/lib/utils';

interface ReportCardPreviewProps {
  result: StudentResult;
}

export const ReportCardPreview: React.FC<ReportCardPreviewProps> = ({ result }) => {
  const { preferences } = useReportCardStore();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Action Header for Screen View */}
      <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 print:hidden">
        <div>
          <span className="text-3xs uppercase tracking-widest text-slate-400 font-black">Digital Sheet</span>
          <h4 className="text-xs font-bold text-slate-700 dark:text-slate-350 mt-0.5">Report Card Preview Console</h4>
        </div>
        <button
          onClick={handlePrint}
          className="py-1.5 px-3 rounded-lg text-xs font-bold bg-primary-blue hover:bg-blue-700 text-white flex items-center gap-1.5 transition-colors cursor-pointer select-none"
        >
          <Printer className="h-3.5 w-3.5" /> Print / Download PDF
        </button>
      </div>

      {/* Report Card Sheet Container */}
      <div
        className={cn(
          'bg-white text-slate-850 p-6 sm:p-10 border shadow-md dark:bg-slate-950 dark:text-slate-100 print:shadow-none print:border-none print:p-0 transition-all rounded-3xl',
          preferences.enableBorderDecorations
            ? 'border-slate-200 dark:border-slate-800 relative'
            : 'border-transparent'
        )}
        id="report-card-sheet"
      >
        {/* 3D-like subtle borders for screen mode only */}
        {preferences.enableBorderDecorations && (
          <div className="absolute inset-2 border border-slate-100 rounded-[22px] pointer-events-none dark:border-slate-850 print:hidden" />
        )}

        {/* Header Branding */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b-2 border-slate-100 pb-6 dark:border-slate-850">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary-blue text-white flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
              <GraduationCap size={26} />
            </div>
            <div className="text-left">
              <h2 className="text-lg font-black text-slate-900 tracking-tight dark:text-white uppercase">
                EDUPULSE ACADEMY
              </h2>
              <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-widest block mt-0.5">
                Official Student Report Card
              </span>
            </div>
          </div>
          <div className="text-center sm:text-right">
            <h3 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              {result.examTitle}
            </h3>
            <p className="text-3xs font-bold text-slate-400 uppercase tracking-widest mt-1">
              Session: {result.academicSession}
            </p>
          </div>
        </div>

        {/* Student details grid */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 p-5 rounded-2xl bg-slate-50/75 dark:bg-slate-900/50 text-xs">
          <div>
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Student Name</span>
            <p className="font-extrabold text-slate-850 dark:text-slate-100 mt-1">{result.studentName}</p>
          </div>
          <div>
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Roll Number</span>
            <p className="font-bold text-slate-800 dark:text-slate-200 mt-1">{result.rollNumber}</p>
          </div>
          <div>
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Cohort Class</span>
            <p className="font-bold text-slate-800 dark:text-slate-200 mt-1">{result.className}</p>
          </div>
          <div>
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Publish Date</span>
            <p className="font-semibold text-slate-600 dark:text-slate-400 mt-1">
              {result.publishedAt
                ? new Date(result.publishedAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'Pending'}
            </p>
          </div>
        </div>

        {/* Subjects list Table */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-100 bg-white/40 dark:border-slate-850 dark:bg-slate-950">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-150 text-3xs font-black uppercase tracking-widest text-slate-400 dark:bg-slate-900/50 dark:border-slate-800">
                <th className="py-3.5 px-4">Subject Name</th>
                <th className="py-3.5 px-4 text-center w-28">Obtained Marks</th>
                <th className="py-3.5 px-4 text-center w-28">Total Marks</th>
                <th className="py-3.5 px-4 text-center w-24">Subject Grade</th>
                <th className="py-3.5 px-4 text-center w-24">Status</th>
                <th className="py-3.5 px-4">Subject Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-850 dark:text-slate-300">
              {result.subjects.map((sub, idx) => (
                <tr key={`${sub.subjectId}-${idx}`} className="hover:bg-slate-50/20">
                  <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                    {sub.subjectName}
                  </td>
                  <td className="py-3.5 px-4 text-center font-extrabold">{sub.obtainedMarks}</td>
                  <td className="py-3.5 px-4 text-center font-semibold text-slate-450">{sub.totalMarks}</td>
                  <td className="py-3.5 px-4 text-center">
                    <GradeBadge grade={sub.grade} />
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span
                      className={cn(
                        'text-2xs font-extrabold uppercase tracking-wider',
                        sub.passStatus === 'Pass'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      )}
                    >
                      {sub.passStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 italic text-slate-600 dark:text-slate-400 font-medium">
                    {sub.remarks}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary aggregate boxes */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 pt-6 dark:border-slate-855">
          <div className="flex flex-col gap-1.5 p-4 rounded-2xl border border-slate-100 bg-slate-50/30 dark:border-slate-850 dark:bg-slate-900/10">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Aggregate Score</span>
            <p className="text-base font-extrabold text-slate-800 dark:text-slate-100">
              {result.totalObtained} <span className="text-slate-400 font-normal">/ {result.totalPossible} Marks</span>
            </p>
          </div>

          <div className="flex flex-col gap-1.5 p-4 rounded-2xl border border-slate-100 bg-slate-50/30 dark:border-slate-850 dark:bg-slate-900/10">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pass Percentage</span>
            <p className="text-lg font-black text-slate-800 dark:text-slate-100">
              {result.percentage}%
            </p>
          </div>

          <div className="flex flex-col gap-1.5 p-4 rounded-2xl border border-slate-100 bg-slate-50/30 dark:border-slate-850 dark:bg-slate-900/10">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Final Status & Grade</span>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">{result.passStatus}</span>
              <GradeBadge grade={result.overallGrade} className="px-2" />
              {preferences.showClassRank && result.classPosition > 0 && (
                <span className="text-2xs font-extrabold text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20 px-2 py-0.5 rounded-md border border-blue-100/10 ml-auto">
                  Rank #{result.classPosition}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Remarks Section */}
        {result.teacherRemarks && (
          <div className="mt-6 p-4 rounded-2xl bg-slate-50/50 border border-slate-100 dark:bg-slate-900/20 dark:border-slate-850 text-xs text-left">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">
              Class Teacher Remarks & Remarks
            </span>
            <p className="italic text-slate-700 dark:text-slate-350 font-medium">
              &ldquo;{result.teacherRemarks}&rdquo;
            </p>
          </div>
        )}

        {/* Signatures pads */}
        <div className="mt-12 grid grid-cols-2 gap-8 border-t border-slate-100/60 pt-10 dark:border-slate-850/60 text-xs">
          {preferences.showTeacherSignature && (
            <div className="text-center space-y-1.5">
              <div className="h-10 flex items-end justify-center select-none font-signature text-blue-600 dark:text-blue-400 text-lg border-b border-dashed border-slate-300 dark:border-slate-800 pb-1.5 max-w-[200px] mx-auto italic font-semibold">
                {result.teacherSignature || 'Sarah Jenkins'}
              </div>
              <p className="font-bold text-slate-750 dark:text-slate-200">Class Teacher</p>
              <span className="text-[9px] font-black text-slate-450 uppercase tracking-widest block leading-none">
                Instructor Signature
              </span>
            </div>
          )}

          {preferences.showPrincipalSignature && (
            <div className="text-center space-y-1.5">
              <div className="h-10 flex items-end justify-center select-none font-signature text-slate-700 dark:text-slate-300 text-lg border-b border-dashed border-slate-300 dark:border-slate-800 pb-1.5 max-w-[200px] mx-auto italic font-semibold">
                {result.principalSignature || 'Principal Minerva'}
              </div>
              <p className="font-bold text-slate-750 dark:text-slate-200">Principal</p>
              <span className="text-[9px] font-black text-slate-450 uppercase tracking-widest block leading-none">
                Academy Stamp / Sign
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportCardPreview;
