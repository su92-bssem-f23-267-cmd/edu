import React, { useState, useEffect } from 'react';
import { StudentMarkEntry } from '@/types/exam';
import { Search, Save, CheckSquare, SearchX, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface MarksEntryTableProps {
  students: { id: string; name: string; rollNumber: string }[];
  totalMarks: number;
  initialMarks?: StudentMarkEntry[];
  onSave: (marks: StudentMarkEntry[], isDraft: boolean) => void;
  isLoading?: boolean;
}

export const MarksEntryTable: React.FC<MarksEntryTableProps> = ({
  students,
  totalMarks,
  initialMarks = [],
  onSave,
  isLoading = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [marksState, setMarksState] = useState<Record<string, { obtainedMarks: string; remarks: string }>>({});
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Initialize values
  useEffect(() => {
    const initialState: Record<string, { obtainedMarks: string; remarks: string }> = {};
    students.forEach((student) => {
      const match = initialMarks.find((m) => m.studentId === student.id);
      initialState[student.id] = {
        obtainedMarks: match ? String(match.obtainedMarks) : '',
        remarks: match?.remarks || '',
      };
    });
    setMarksState(initialState);
  }, [students, initialMarks]);

  const handleMarkChange = (studentId: string, val: string) => {
    // Validate bounds
    const numeric = Number(val);
    let error = '';
    if (val !== '') {
      if (isNaN(numeric)) {
        error = 'Must be a number';
      } else if (numeric < 0) {
        error = 'Cannot be negative';
      } else if (numeric > totalMarks) {
        error = `Max is ${totalMarks}`;
      }
    }

    setValidationErrors((prev) => ({
      ...prev,
      [studentId]: error,
    }));

    setMarksState((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        obtainedMarks: val,
      },
    }));
  };

  const handleRemarksChange = (studentId: string, val: string) => {
    setMarksState((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        remarks: val,
      },
    }));
  };

  const handleAction = (isDraft: boolean) => {
    // Check for validation errors
    const errorsExist = Object.values(validationErrors).some((err) => err !== '');
    if (errorsExist) {
      alert('Please correct validation errors before saving marks.');
      return;
    }

    const payload: StudentMarkEntry[] = students.map((student) => {
      const state = marksState[student.id];
      const obtained = state && state.obtainedMarks !== '' ? Number(state.obtainedMarks) : 0;
      return {
        studentId: student.id,
        studentName: student.name,
        rollNumber: student.rollNumber,
        obtainedMarks: obtained,
        totalMarks,
        remarks: state?.remarks || '',
      };
    });

    onSave(payload, isDraft);
  };

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.rollNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Roster Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:max-w-xs">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <Input
            placeholder="Search students by name or roll..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 text-xs h-9 border-slate-200 dark:border-slate-800"
          />
        </div>
        
        <div className="flex gap-2 w-full sm:w-auto">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleAction(true)}
            isLoading={isLoading}
            className="text-xs h-9 px-4 border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900 gap-1.5 flex-1 sm:flex-none"
          >
            <Save className="h-3.5 w-3.5" /> Save Draft
          </Button>
          <Button
            size="sm"
            variant="default"
            onClick={() => handleAction(false)}
            isLoading={isLoading}
            className="text-xs h-9 px-4 bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 flex-1 sm:flex-none"
          >
            <CheckSquare className="h-3.5 w-3.5" /> Submit Marks
          </Button>
        </div>
      </div>

      {filteredStudents.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center gap-2">
          <SearchX className="h-8 w-8 text-slate-350 animate-bounce" />
          <p className="text-sm font-semibold text-slate-500">No students found matching your query.</p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-100 text-3xs font-extrabold uppercase tracking-widest text-slate-400 dark:bg-slate-900/50 dark:border-slate-800">
                  <th className="py-4 px-5 w-24">Roll Number</th>
                  <th className="py-4 px-5">Student Name</th>
                  <th className="py-4 px-5 w-36">Obtained Marks ({totalMarks})</th>
                  <th className="py-4 px-5">Performance Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/60 text-xs text-slate-700 dark:divide-slate-850 dark:text-slate-300">
                {filteredStudents.map((student) => {
                  const state = marksState[student.id] || { obtainedMarks: '', remarks: '' };
                  const error = validationErrors[student.id];

                  return (
                    <tr key={student.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                      <td className="py-4 px-5 font-bold text-slate-850 dark:text-slate-250">
                        {student.rollNumber}
                      </td>
                      <td className="py-4 px-5 font-semibold text-slate-800 dark:text-slate-100">
                        {student.name}
                      </td>
                      <td className="py-3 px-5">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              placeholder="--"
                              value={state.obtainedMarks}
                              onChange={(e) => handleMarkChange(student.id, e.target.value)}
                              className={cn(
                                "h-8.5 text-xs w-20 text-center font-bold",
                                error ? "border-rose-500 focus:ring-rose-500" : "border-slate-200 dark:border-slate-800"
                              )}
                            />
                            <span className="text-slate-400 text-2xs">/ {totalMarks}</span>
                          </div>
                          {error && (
                            <p className="text-[10px] text-rose-500 font-extrabold flex items-center gap-1">
                              <ShieldAlert className="h-3 w-3" /> {error}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-5">
                        <Input
                          placeholder="e.g. Excellent conceptual solving"
                          value={state.remarks}
                          onChange={(e) => handleRemarksChange(student.id, e.target.value)}
                          className="h-8.5 text-xs border-slate-200 dark:border-slate-800 font-medium"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout */}
          <div className="grid md:hidden gap-3">
            {filteredStudents.map((student) => {
              const state = marksState[student.id] || { obtainedMarks: '', remarks: '' };
              const error = validationErrors[student.id];

              return (
                <div
                  key={student.id}
                  className="p-4 border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70 rounded-2xl flex flex-col gap-3"
                >
                  <div className="flex justify-between items-start border-b border-slate-100 pb-2 dark:border-slate-800">
                    <div>
                      <span className="text-3xs font-extrabold uppercase text-slate-400 tracking-wider">
                        {student.rollNumber}
                      </span>
                      <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 mt-0.5">
                        {student.name}
                      </h4>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-3xs uppercase tracking-wider font-extrabold text-slate-400 block">Obtained Marks</label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          placeholder="--"
                          value={state.obtainedMarks}
                          onChange={(e) => handleMarkChange(student.id, e.target.value)}
                          className={cn(
                            "h-8.5 text-xs w-24 text-center font-bold bg-white dark:bg-slate-950",
                            error ? "border-rose-500 focus:ring-rose-500" : "border-slate-200 dark:border-slate-800"
                          )}
                        />
                        <span className="text-slate-400 text-xs">/ {totalMarks}</span>
                      </div>
                      {error && (
                        <p className="text-[10px] text-rose-500 font-extrabold flex items-center gap-1 mt-0.5">
                          <ShieldAlert className="h-3 w-3" /> {error}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-3xs uppercase tracking-wider font-extrabold text-slate-400 block">Remarks</label>
                      <Input
                        placeholder="e.g. Needs practice"
                        value={state.remarks}
                        onChange={(e) => handleRemarksChange(student.id, e.target.value)}
                        className="h-8.5 text-xs border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 font-medium"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default MarksEntryTable;
