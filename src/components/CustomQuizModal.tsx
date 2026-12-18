import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { CATEGORIES, CORE_CATEGORY_IDS } from '../data/questions';
import type { CoreCategoryId, Difficulty, Question } from '../types/quiz';

interface CustomQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCategories: CoreCategoryId[];
  onChangeCategories: (categories: CoreCategoryId[]) => void;
  includeUserQuestions: boolean;
  onToggleIncludeUserQuestions: (include: boolean) => void;
  customQuestions: Question[];
  onAddCustomQuestion: (question: Question) => void;
  onDeleteCustomQuestion: (questionId: string) => void;
}

export function CustomQuizModal({
  isOpen,
  onClose,
  selectedCategories,
  onChangeCategories,
  includeUserQuestions,
  onToggleIncludeUserQuestions,
  customQuestions,
  onAddCustomQuestion,
  onDeleteCustomQuestion,
}: CustomQuizModalProps) {
  const [prompt, setPrompt] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [optionC, setOptionC] = useState('');
  const [optionD, setOptionD] = useState('');
  const [correctIndex, setCorrectIndex] = useState<number>(0);
  const [explanation, setExplanation] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const toggleCategory = (catId: CoreCategoryId) => {
    if (selectedCategories.includes(catId)) {
      if (selectedCategories.length === 1 && !includeUserQuestions) return;
      onChangeCategories(selectedCategories.filter((id) => id !== catId));
    } else {
      onChangeCategories([...selectedCategories, catId]);
    }
  };

  const handleCreateQuestion = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedPrompt = prompt.trim();
    const opts: [string, string, string, string] = [
      optionA.trim(),
      optionB.trim(),
      optionC.trim(),
      optionD.trim(),
    ];
    const trimmedExplanation = explanation.trim();

    if (!trimmedPrompt || opts.some((o) => o.length === 0)) {
      setFormError('Please fill in the question prompt and all 4 options.');
      return;
    }

    const newQuestion: Question = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      category: 'custom',
      difficulty,
      prompt: trimmedPrompt,
      options: opts,
      correctIndex,
      explanation:
        trimmedExplanation || `The correct answer is "${opts[correctIndex]}".`,
    };

    onAddCustomQuestion(newQuestion);
    onToggleIncludeUserQuestions(true);
    setPrompt('');
    setOptionA('');
    setOptionB('');
    setOptionC('');
    setOptionD('');
    setCorrectIndex(0);
    setExplanation('');
    setFormError(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl glass-card p-6 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Configure Custom Mix
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Combine topics from any category or add your own custom questions.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Category Mix Selector */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Included Built-in Categories
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CORE_CATEGORY_IDS.map((catId) => {
                  const meta = CATEGORIES.find((c) => c.id === catId);
                  const active = selectedCategories.includes(catId);
                  return (
                    <button
                      key={catId}
                      type="button"
                      onClick={() => toggleCategory(catId)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left text-sm font-medium transition-all cursor-pointer ${
                        active
                          ? 'border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <span>{meta?.name ?? catId}</span>
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                          active
                            ? 'bg-indigo-500 border-indigo-500 text-white'
                            : 'border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Toggle User Questions */}
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Include Your Custom Questions ({customQuestions.length})
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Saved locally in your browser across sessions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleIncludeUserQuestions(!includeUserQuestions)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  includeUserQuestions
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {includeUserQuestions ? 'Included' : 'Excluded'}
              </button>
            </div>

            {/* Add Custom Question Form */}
            <form
              onSubmit={handleCreateQuestion}
              className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Add a Custom Question
                </h3>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                  className="text-xs font-medium rounded-lg px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Enter your question prompt..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { label: 'Option 1', value: optionA, setter: setOptionA, idx: 0 },
                  { label: 'Option 2', value: optionB, setter: setOptionB, idx: 1 },
                  { label: 'Option 3', value: optionC, setter: setOptionC, idx: 2 },
                  { label: 'Option 4', value: optionD, setter: setOptionD, idx: 3 },
                ].map((opt) => (
                  <div key={opt.idx} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCorrectIndex(opt.idx)}
                      title="Mark as correct option"
                      className={`shrink-0 w-7 h-7 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                        correctIndex === opt.idx
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-emerald-400'
                      }`}
                    >
                      {opt.idx + 1}
                    </button>
                    <input
                      type="text"
                      value={opt.value}
                      onChange={(e) => opt.setter(e.target.value)}
                      placeholder={`${opt.label}${correctIndex === opt.idx ? ' (Correct)' : ''}`}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>
                ))}
              </div>

              <input
                type="text"
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Explanation shown after answering (optional)..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />

              {formError && (
                <p className="text-xs font-medium text-rose-500">{formError}</p>
              )}

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Click number 1–4 to mark the correct option.
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Question
                </button>
              </div>
            </form>

            {/* Saved Custom Questions List */}
            {customQuestions.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Your Saved Questions
                </h4>
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {customQuestions.map((q) => (
                    <div
                      key={q.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                          {q.prompt}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {q.difficulty} • Answer: {q.options[q.correctIndex]}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteCustomQuestion(q.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        aria-label="Delete custom question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
