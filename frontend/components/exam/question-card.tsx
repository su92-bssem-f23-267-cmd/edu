import React, { useState } from 'react';
import { Question } from '@/types/exam';
import { Trash2, Edit2, CheckCircle2, BookOpen, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface QuestionCardProps {
  question: Question;
  onEdit?: (question: Question) => void;
  onDelete?: (id: string) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({ question, onEdit, onDelete }) => {
  const [showAnswer, setShowAnswer] = useState(false);

  const getDifficultyColor = (level: Question['difficultyLevel']) => {
    switch (level) {
      case 'Easy':
        return 'bg-emerald-50 text-emerald-700 border-emerald-250 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30';
      case 'Medium':
        return 'bg-blue-50 text-blue-700 border-blue-250 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/30';
      case 'Hard':
        return 'bg-rose-50 text-rose-700 border-rose-250 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30';
    }
  };

  const getQuestionTypeBadge = (type: Question['questionType']) => {
    switch (type) {
      case 'MCQ':
        return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/20 dark:text-purple-400';
      case 'Short':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-400';
      case 'Long':
        return 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/20 dark:text-pink-400';
      case 'True/False':
        return 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/20 dark:text-cyan-400';
    }
  };

  return (
    <div className="overflow-hidden border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-950/70 rounded-2xl p-5">
      {/* Header tags */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-850 px-2 py-0.5 rounded">
            {question.subjectName}
          </span>
          <span className="text-[10px] text-slate-400 font-semibold truncate max-w-[120px]">
            Ch: {question.chapter}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              'px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider',
              getDifficultyColor(question.difficultyLevel)
            )}
          >
            {question.difficultyLevel}
          </span>
          <span
            className={cn(
              'px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider',
              getQuestionTypeBadge(question.questionType)
            )}
          >
            {question.questionType}
          </span>
          <span className="bg-slate-150/70 text-slate-700 font-black text-[10px] dark:bg-slate-850 dark:text-slate-300 px-2 py-0.5 rounded">
            {question.marks} M
          </span>
        </div>
      </div>

      {/* Question Statement */}
      <div className="mt-4">
        <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
          {question.questionStatement}
        </p>
      </div>

      {/* MCQ options if any */}
      {question.questionType === 'MCQ' && question.options && (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {question.options.map((opt, index) => {
            const letters = ['A', 'B', 'C', 'D'];
            const isCorrectOption = opt === question.correctAnswer && showAnswer;

            return (
              <div
                key={`${opt}-${index}`}
                className={cn(
                  'flex items-center gap-2 p-2.5 rounded-xl border text-xs transition-colors',
                  isCorrectOption
                    ? 'bg-emerald-50/70 border-emerald-250 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-400'
                    : 'border-slate-100 bg-slate-50/40 text-slate-700 dark:border-slate-850 dark:bg-slate-900/10 dark:text-slate-350'
                )}
              >
                <span className={cn(
                  "w-5 h-5 rounded-lg flex items-center justify-center font-bold text-[10px] shrink-0 border",
                  isCorrectOption 
                    ? "bg-emerald-600 border-emerald-600 text-white" 
                    : "bg-white border-slate-200 text-slate-500 dark:bg-slate-900 dark:border-slate-750"
                )}>
                  {letters[index]}
                </span>
                <span className="truncate">{opt}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Action buttons and Show/Hide Answer */}
      <div className="mt-5 pt-3.5 border-t border-slate-100/60 dark:border-slate-800/60 flex items-center justify-between gap-2.5">
        <Button
          size="xs"
          variant="ghost"
          onClick={() => setShowAnswer(!showAnswer)}
          className="text-[10px] h-7 gap-1 px-2.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100"
        >
          {showAnswer ? (
            <>
              <EyeOff className="h-3.5 w-3.5" /> Hide Answer
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" /> Show Answer
            </>
          )}
        </Button>

        {showAnswer && (
          <div className="flex items-center gap-1.5 text-2xs font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20 px-2.5 py-1 rounded-lg border border-emerald-100/30">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            <span>Correct: {question.correctAnswer}</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 ml-auto">
          {onEdit && (
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onEdit(question)}
              className="h-7.5 w-7.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg dark:text-slate-400 dark:hover:text-white"
              title="Edit Question"
            >
              <Edit2 className="h-3.5 w-3.5" />
            </Button>
          )}
          {onDelete && (
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onDelete(question.id)}
              className="h-7.5 w-7.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg dark:hover:bg-rose-950/20"
              title="Delete Question"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuestionCard;
