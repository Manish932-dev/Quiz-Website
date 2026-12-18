import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Layers,
  Play,
  SlidersHorizontal,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { CATEGORIES } from '../data/questions';
import type {
  CategoryId,
  Difficulty,
  Question,
  QuestionCount,
  QuizAttempt,
  QuizConfig,
} from '../types/quiz';
import { countMatchingPool } from '../utils/quizLogic';
import { CategoryIcon } from './CategoryIcon';

interface HomeViewProps {
  config: QuizConfig;
  allQuestions: readonly Question[];
  customQuestions: readonly Question[];
  history: readonly QuizAttempt[];
  onChangeConfig: (updater: (prev: QuizConfig) => QuizConfig) => void;
  onStartQuiz: (overrideConfig?: QuizConfig) => void;
  onOpenCustomModal: () => void;
  onOpenLeaderboard: () => void;
}

const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];
const QUESTION_COUNTS: QuestionCount[] = [5, 10, 15];

export function HomeView({
  config,
  allQuestions,
  customQuestions,
  history,
  onChangeConfig,
  onStartQuiz,
  onOpenCustomModal,
  onOpenLeaderboard,
}: HomeViewProps) {
  const { exactCount, totalInScope } = countMatchingPool(
    allQuestions,
    customQuestions,
    config,
  );

  const bestScore = history.reduce((max, item) => Math.max(max, item.percentage), 0);

  const handleQuickStart = () => {
    onStartQuiz();
  };

  const getCategoryQuestionCount = (catId: CategoryId): number => {
    if (catId === 'custom') {
      const coreCount = allQuestions.filter((q) =>
        config.customCategories.includes(q.category as Exclude<CategoryId, 'custom'>),
      ).length;
      return coreCount + (config.includeUserQuestions ? customQuestions.length : 0);
    }
    return allQuestions.filter((q) => q.category === catId).length;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      className="space-y-8 pb-12"
    >
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl glass-card p-6 sm:p-10">
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25">
              <Sparkles className="w-3.5 h-3.5" />
              <span>60+ Curated Questions • Timed Challenge</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Sharpen your edge with{' '}
              <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500 bg-clip-text text-transparent">
                rapid-fire quizzes
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              Test your mastery across Web Development, C Programming, Computer Science, and
              General Knowledge—complete with instant explanations, 20-second countdowns, and
              persistent score tracking.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleQuickStart}
                disabled={totalInScope === 0}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 text-white font-semibold shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Quick Start Quiz
              </button>

              {history.length > 0 && (
                <button
                  type="button"
                  onClick={onOpenLeaderboard}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 hover:border-indigo-400 dark:hover:border-indigo-500 text-slate-800 dark:text-slate-200 font-semibold text-sm transition-colors cursor-pointer"
                >
                  <Trophy className="w-4 h-4 text-amber-500" />
                  Best Score: {bestScore}%
                </button>
              )}
            </div>
          </div>

          {/* Quick Stats Pill Card */}
          <div className="grid grid-cols-3 lg:grid-cols-1 gap-3 lg:w-64 shrink-0">
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-950/60 p-3.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Timer</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">20s / Q</p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-950/60 p-3.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Bank</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {allQuestions.length + customQuestions.length} Qs
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-950/60 p-3.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                <Trophy className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Runs</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {history.length} Saved
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Step 1: Category Selection */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              1. Choose a Category
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Select a domain or customize your own mix.
            </p>
          </div>
          {config.category === 'custom' && (
            <button
              type="button"
              onClick={onOpenCustomModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300 border border-fuchsia-500/30 hover:bg-fuchsia-500/25 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Edit Custom Mix & Questions
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORIES.map((category) => {
            const isSelected = config.category === category.id;
            const count = getCategoryQuestionCount(category.id);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => {
                  onChangeConfig((prev) => ({ ...prev, category: category.id }));
                }}
                className={`group relative text-left rounded-2xl p-5 transition-all cursor-pointer border ${
                  isSelected
                    ? 'glass-card border-indigo-500 dark:border-indigo-400 ring-2 ring-indigo-500/25 -translate-y-0.5'
                    : 'glass-card hover:border-slate-300 dark:hover:border-slate-700 hover:-translate-y-0.5'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${category.iconBgClass} text-white flex items-center justify-center shadow-md`}
                  >
                    <CategoryIcon category={category.id} className="w-5 h-5" />
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${category.badgeClass}`}
                  >
                    {count} Qs
                  </span>
                </div>

                <h3 className="mt-4 font-bold text-base text-slate-900 dark:text-white flex items-center justify-between">
                  <span>{category.name}</span>
                  {category.id === 'custom' && (
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        onChangeConfig((prev) => ({ ...prev, category: 'custom' }));
                        onOpenCustomModal();
                      }}
                      className="text-xs font-medium text-fuchsia-600 dark:text-fuchsia-400 hover:underline"
                    >
                      Customize
                    </span>
                  )}
                </h3>

                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {category.shortDescription}
                </p>

                {isSelected && (
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    Selected
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2 & 3: Difficulty, Count & Launch */}
      <section className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Difficulty Selector */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-900 dark:text-white">
              2. Difficulty Level
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {DIFFICULTIES.map((level) => {
                const active = config.difficulty === level;
                const activeClasses =
                  level === 'Easy'
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                    : level === 'Medium'
                      ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                      : 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300';

                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() =>
                      onChangeConfig((prev) => ({ ...prev, difficulty: level }))
                    }
                    className={`py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? activeClasses
                        : 'border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question Count Selector */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-900 dark:text-white">
              3. Question Count
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {QUESTION_COUNTS.map((count) => {
                const active = config.questionCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() =>
                      onChangeConfig((prev) => ({ ...prev, questionCount: count }))
                    }
                    className={`py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    {count} Questions
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Pool Info & Start Button */}
        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm text-slate-600 dark:text-slate-400">
            {totalInScope === 0 ? (
              <span className="text-rose-500 font-medium">
                No questions match this custom selection. Add a category or custom question.
              </span>
            ) : exactCount >= config.questionCount ? (
              <span>
                Ready with{' '}
                <strong className="text-slate-900 dark:text-white">
                  {config.questionCount}
                </strong>{' '}
                shuffled {config.difficulty.toLowerCase()} questions.
              </span>
            ) : (
              <span>
                Found{' '}
                <strong className="text-slate-900 dark:text-white">{exactCount}</strong> exact{' '}
                {config.difficulty.toLowerCase()} match
                {exactCount === 1 ? '' : 'es'} — remaining slots will draw from adjacent
                difficulties in this scope (up to{' '}
                <strong className="text-slate-900 dark:text-white">
                  {Math.min(config.questionCount, totalInScope)}
                </strong>{' '}
                questions).
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onStartQuiz()}
            disabled={totalInScope === 0}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-600 hover:brightness-110 disabled:opacity-50 text-white font-bold shadow-lg shadow-indigo-500/25 transition-all cursor-pointer shrink-0"
          >
            <span>Start Quiz</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </motion.div>
  );
}
