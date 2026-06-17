export type ExamType = 'Monthly Test' | 'Mid-Term' | 'Final Exam' | 'Quiz' | 'Unit Test';

export type ExamStatus = 'Draft' | 'Scheduled' | 'Ongoing' | 'Completed' | 'Published';

export interface Exam {
  id: string;
  title: string;
  academicSession: string;
  classId: string;
  section: string;
  subjects: string[];
  examType: ExamType;
  startDate: string;
  endDate: string;
  description: string;
  status: ExamStatus;
}

export interface ExamScheduleSlot {
  subjectName: string;
  examDate: string;
  day: string;
  startTime: string;
  endTime: string;
  venue: string;
  invigilatorName: string;
}

export interface ExamSchedule {
  examId: string;
  classId: string;
  examType: string;
  slots: ExamScheduleSlot[];
}

export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';

export type QuestionType = 'MCQ' | 'Short' | 'Long' | 'True/False';

export interface Question {
  id: string;
  subjectId: string;
  subjectName: string;
  chapter: string;
  difficultyLevel: DifficultyLevel;
  questionType: QuestionType;
  marks: number;
  questionStatement: string;
  correctAnswer?: string;
  options?: string[];
  createdAt: string;
}

export interface SubjectResult {
  subjectId: string;
  subjectName: string;
  obtainedMarks: number;
  totalMarks: number;
  grade: string;
  remarks: string;
  passStatus: 'Pass' | 'Fail';
}

export interface StudentResult {
  studentId: string;
  studentName: string;
  rollNumber: string;
  classId: string;
  className: string;
  examId: string;
  examTitle: string;
  examType: string;
  academicSession: string;
  totalObtained: number;
  totalPossible: number;
  percentage: number;
  overallGrade: string;
  passStatus: 'Pass' | 'Fail';
  classPosition: number;
  isPublished: boolean;
  teacherRemarks?: string;
  teacherSignature?: string;
  principalSignature?: string;
  publishedAt?: string;
  subjects: SubjectResult[];
}

export interface StudentMarkEntry {
  rollNumber: string;
  studentId: string;
  studentName: string;
  obtainedMarks: number;
  totalMarks: number;
  remarks?: string;
}

export interface ExamMarksSubmission {
  id: string;
  examId: string;
  classId: string;
  subjectId: string;
  subjectName: string;
  isDraft: boolean;
  submittedBy: string;
  submittedAt: string;
  marks: StudentMarkEntry[];
}
