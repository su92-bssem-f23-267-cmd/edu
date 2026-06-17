'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { QuestionCard } from '@/components/exam/question-card';
import { QuestionForm } from '@/components/exam/question-form';
import { useQuestionBankStore } from '@/store/questionBankStore';
import { useSubjectStore } from '@/store/subjectStore';
import { Plus, Search, BookOpen, SlidersHorizontal, AlertCircle, X, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Question } from '@/types/exam';

export default function AdminQuestionBankPage() {
  const {
    questions,
    addQuestion,
    updateQuestion,
    deleteQuestion,
  } = useQuestionBankStore();

  const { subjects } = useSubjectStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  // Form Modal States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | undefined>(undefined);

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this question? This action cannot be undone.')) {
      deleteQuestion(id);
    }
  };

  const handleEditClick = (q: Question) => {
    setEditingQuestion(q);
    setIsFormOpen(true);
  };

  const handleCreateClick = () => {
    setEditingQuestion(undefined);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (data: any) => {
    if (editingQuestion) {
      updateQuestion(editingQuestion.id, data);
      alert('Mock: Question updated successfully!');
    } else {
      addQuestion(data);
      alert('Mock: Question added to library successfully!');
    }
    setIsFormOpen(false);
    setEditingQuestion(undefined);
  };

  // Filter questions
  const filteredQuestions = questions.filter((q) => {
    const matchesSearch = q.questionStatement.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.chapter.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject = selectedSubjectId === 'all' || q.subjectId === selectedSubjectId;
    const matchesDifficulty = selectedDifficulty === 'all' || q.difficultyLevel === selectedDifficulty;
    const matchesType = selectedType === 'all' || q.questionType === selectedType;
    return matchesSearch && matchesSubject && matchesDifficulty && matchesType;
  });

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Title Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-5 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Question Bank Library
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Create, manage, and catalog examination questions categorized by subject, chapter, and difficulty level.
          </p>
        </div>
        
        <Button
          onClick={handleCreateClick}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-9 px-4 shadow-sm gap-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Create Question
        </Button>
      </div>

      {/* Filter panel */}
      <div className="flex flex-col lg:flex-row gap-3 items-center justify-between p-4 rounded-2xl border border-slate-100 bg-white/70 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
        <div className="relative w-full lg:max-w-xs">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <Input
            placeholder="Search questions or chapters..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 text-xs h-9 border-slate-200 dark:border-slate-800"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters:</span>
          </div>

          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="py-1.5 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 text-slate-700 dark:text-slate-200"
          >
            <option value="all">All Subjects</option>
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </select>

          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="py-1.5 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 text-slate-700 dark:text-slate-200"
          >
            <option value="all">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="py-1.5 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 text-slate-700 dark:text-slate-200"
          >
            <option value="all">All Formats</option>
            <option value="MCQ">MCQ</option>
            <option value="Short">Short Answer</option>
            <option value="Long">Long Answer</option>
            <option value="True/False">True / False</option>
          </select>
        </div>
      </div>

      {/* Questions list */}
      {filteredQuestions.length === 0 ? (
        <Card className="border-dashed border-slate-200 dark:border-slate-850 p-12 text-center flex flex-col items-center justify-center gap-3">
          <HelpCircle className="h-10 w-10 text-slate-350 animate-bounce" />
          <div>
            <h4 className="font-bold text-slate-750 dark:text-slate-300">No questions found</h4>
            <p className="text-xs text-slate-500 mt-1">
              Add sample questions using the "Create Question" button or adjust filters.
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredQuestions.map((q) => (
            <motion.div
              key={q.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25 }}
            >
              <QuestionCard
                question={q}
                onEdit={handleEditClick}
                onDelete={handleDelete}
              />
            </motion.div>
          ))}
        </div>
      )}

      {/* Creation/Editing Modal Dialog */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col dark:bg-slate-950 dark:border-slate-800"
            >
              <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b border-slate-100 dark:bg-slate-900 dark:border-slate-850">
                <div>
                  <span className="text-[10px] font-black text-slate-450 uppercase tracking-widest block leading-none">
                    Library Catalog
                  </span>
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-white mt-1.5 leading-none">
                    {editingQuestion ? 'Edit Question Statement' : 'Add Question Item'}
                  </h3>
                </div>
                <button
                  onClick={() => setIsFormOpen(false)}
                  className="p-1.5 rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
              <div className="p-6 overflow-y-auto max-h-[75vh]">
                <QuestionForm
                  initialData={editingQuestion}
                  onSubmit={handleFormSubmit}
                  onCancel={() => setIsFormOpen(false)}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
