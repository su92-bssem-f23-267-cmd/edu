import React, { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { Question, QuestionType, DifficultyLevel } from '@/types/exam';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuestionFormProps {
  initialData?: Question;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

const questionSchema = zod.object({
  subjectId: zod.string().min(1, { message: 'Subject is required.' }),
  subjectName: zod.string().min(1, { message: 'Subject Name is required.' }),
  chapter: zod.string().min(1, { message: 'Chapter is required.' }),
  difficultyLevel: zod.enum(['Easy', 'Medium', 'Hard'] as const),
  questionType: zod.enum(['MCQ', 'Short', 'Long', 'True/False'] as const),
  marks: zod.coerce
    .number()
    .min(1, { message: 'Marks must be at least 1.' })
    .max(100, { message: 'Marks cannot exceed 100.' }),
  questionStatement: zod.string().min(5, { message: 'Statement must be at least 5 characters.' }),
  correctAnswer: zod.string().min(1, { message: 'Correct answer is required.' }),
  options: zod.array(zod.string()).optional(),
});

type QuestionFormValues = zod.infer<typeof questionSchema>;

export const QuestionForm: React.FC<QuestionFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
}) => {
  const [qType, setQType] = useState<QuestionType>(initialData?.questionType || 'MCQ');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<QuestionFormValues>({
    resolver: zodResolver(questionSchema) as any,
    defaultValues: {
      subjectId: initialData?.subjectId || 'sub_1',
      subjectName: initialData?.subjectName || 'Algebra',
      chapter: initialData?.chapter || '',
      difficultyLevel: initialData?.difficultyLevel || 'Medium',
      questionType: initialData?.questionType || 'MCQ',
      marks: initialData?.marks || 2,
      questionStatement: initialData?.questionStatement || '',
      correctAnswer: initialData?.correctAnswer || '',
      options: initialData?.options || ['', '', '', ''],
    },
  });

  const selectedType = watch('questionType');

  useEffect(() => {
    if (selectedType) {
      setQType(selectedType);
      // If true/false is selected, adjust correct answers
      if (selectedType === 'True/False') {
        setValue('correctAnswer', 'True');
      } else if (selectedType === 'Short' || selectedType === 'Long') {
        setValue('correctAnswer', '');
      }
    }
  }, [selectedType, setValue]);

  const handleFormSubmit = (data: QuestionFormValues) => {
    // If not MCQ, delete options from object
    const payload = { ...data };
    if (data.questionType !== 'MCQ') {
      delete payload.options;
    }
    onSubmit(payload);
  };

  const handleSubjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setValue('subjectId', val);
    if (val === 'sub_1') setValue('subjectName', 'Algebra');
    else if (val === 'sub_2') setValue('subjectName', 'Physics');
    else if (val === 'sub_3') setValue('subjectName', 'Chemistry');
    else if (val === 'sub_4') setValue('subjectName', 'Biology');
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Subject Select */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Subject</label>
          <select
            className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200"
            onChange={handleSubjectChange}
            defaultValue={initialData?.subjectId || 'sub_1'}
          >
            <option value="sub_1">Algebra</option>
            <option value="sub_2">Physics</option>
            <option value="sub_3">Chemistry</option>
            <option value="sub_4">Biology</option>
          </select>
        </div>

        {/* Chapter */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Chapter / Unit</label>
          <Input
            required
            placeholder="e.g. Kinematics"
            className="text-xs py-2.5 h-10 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-semibold"
            {...register('chapter')}
          />
          {errors.chapter && <p className="text-[10px] text-red-500 font-semibold">{errors.chapter.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Difficulty Level */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Difficulty</label>
          <select
            className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200"
            {...register('difficultyLevel')}
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        {/* Question Type */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Question Type</label>
          <select
            className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200"
            {...register('questionType')}
          >
            <option value="MCQ">Multiple Choice (MCQ)</option>
            <option value="Short">Short Question</option>
            <option value="Long">Long Question</option>
            <option value="True/False">True / False</option>
          </select>
        </div>

        {/* Marks */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Allocated Marks</label>
          <Input
            type="number"
            className="text-xs py-2.5 h-10 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-semibold"
            {...register('marks')}
          />
          {errors.marks && <p className="text-[10px] text-red-500 font-semibold">{errors.marks.message}</p>}
        </div>
      </div>

      {/* Question Statement */}
      <div className="space-y-1">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Question Statement</label>
        <textarea
          required
          rows={3}
          placeholder="Type the question statement here..."
          className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200 leading-normal"
          {...register('questionStatement')}
        />
        {errors.questionStatement && <p className="text-[10px] text-red-500 font-semibold">{errors.questionStatement.message}</p>}
      </div>

      {/* MCQ Options Configuration */}
      {qType === 'MCQ' && (
        <div className="space-y-3 p-4 rounded-2xl bg-slate-50/50 border border-slate-100 dark:bg-slate-900/10 dark:border-slate-800">
          <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
            MCQ Options (Provide exactly 4 choices)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((index) => {
              const letters = ['A', 'B', 'C', 'D'];
              return (
                <div key={index} className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black text-slate-400 w-5 text-center">{letters[index]}</span>
                    <Input
                      required
                      placeholder={`Option ${letters[index]}`}
                      className="text-xs py-2 h-9 border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950"
                      {...register(`options.${index}` as any)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          {errors.options && <p className="text-[10px] text-red-500 font-semibold">Please specify all MCQ options.</p>}
        </div>
      )}

      {/* Correct Answer */}
      <div className="space-y-1">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Correct Answer Value</label>
        {qType === 'True/False' ? (
          <select
            className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200"
            {...register('correctAnswer')}
          >
            <option value="True">True</option>
            <option value="False">False</option>
          </select>
        ) : qType === 'MCQ' ? (
          <div className="space-y-2">
            <span className="text-[10px] text-slate-400 block font-medium">Select which of the options matches the correct answer:</span>
            <select
              className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 focus:ring-1 focus:ring-primary-blue text-slate-700 dark:text-slate-200"
              onChange={(e) => {
                const optIdx = parseInt(e.target.value);
                const currentOpts = watch('options') || [];
                setValue('correctAnswer', currentOpts[optIdx] || '');
              }}
              defaultValue="0"
            >
              <option value="0">Option A</option>
              <option value="1">Option B</option>
              <option value="2">Option C</option>
              <option value="3">Option D</option>
            </select>
          </div>
        ) : (
          <Input
            required
            placeholder="Specify key parameters or complete correct solution..."
            className="text-xs py-2.5 h-10 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-semibold"
            {...register('correctAnswer')}
          />
        )}
        {errors.correctAnswer && <p className="text-[10px] text-red-500 font-semibold">{errors.correctAnswer.message}</p>}
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="text-xs h-9 px-4 border-slate-200 hover:bg-slate-50 text-slate-650 dark:border-slate-800 dark:text-slate-350 dark:hover:bg-slate-900"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          isLoading={isSubmitting}
          className="text-xs h-9 px-5 bg-primary-blue hover:bg-blue-700 text-white"
        >
          {initialData ? 'Save Changes' : 'Create Question'}
        </Button>
      </div>
    </form>
  );
};

export default QuestionForm;
