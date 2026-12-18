import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  HelpCircle,
  LayoutGrid,
  RotateCcw,
  Share2,
  Trophy,
  XCircle,
} from 'lucide-react';
import { getCategoryName } from '../data/questions';
import type { AnswerRecord, QuizAttempt } from '../types/quiz';
import {
  buildShareSummary,
  formatDuration,
  getPerformanceBadge,
} from '../utils/quizLogic';

interface ResultsViewProps {
  attempt: QuizAttempt;
  records: AnswerRecord[];
  onRetryQuiz: () => void;
  onChooseNewCategory: () => void;
  onViewLeaderboard: () => void;
}

export function ResultsView({
  attempt,
  records,
  onRetryQuiz,
  onChooseNewCategory,
  onViewLeaderboard,
}: ResultsViewProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    // Automatically expand missed/unanswered items so learning is effortless
    records.forEach((rec, idx) => {
      if (!rec.isCorrect) {
        initial[`${rec.questionId}-${idx}`] = true;
      }
    });
    return initial;
  });
  const [copied, setCopied] = useState(false);

  const badge = getPerformanceBadge(attempt.percentage);

  const toggleItem = (key: string) => {
    setExpandedIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allExpanded =
    records.length > 0 &&
    records.every((rec, idx) => Boolean(expandedIds[`${rec.questionId}-${idx}`]));

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedIds({});
    } else {
      const next: Record<string, boolean> = {};
      records.forEach((rec, idx) => {
        next[`${rec.questionId}-${idx}`] = true;
      });
      setExpandedIds(next);
    }
  };

  const handleShareScore = async () => {
    const text = buildShareSummary(attempt);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.25 }}
      className="max-w-4xl mx-auto space-y-8 pb-14"
    >
      {/* Summary Header Card */}
      <section className="relative overflow-hidden glass-card rounded-3xl p-6 sm:p-10">
        <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r ${badge.colorClass} shadow-md`}
              >
                <Award className="w-3.5 h-3.5" />
                {badge.title}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {getCategoryName(attempt.category)} • {attempt.difficulty}
              </span>
            </div>

            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                Quiz Complete!
              </h1>
              <p className="mt-1 text-slate-600 dark:text-slate-300 text-base">
                {badge.subtitle}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onRetryQuiz}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Retry This Quiz
              </button>

              <button
                type="button"
                onClick={onChooseNewCategory}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 hover:border-indigo-400 dark:hover:border-indigo-500 text-slate-800 dark:text-slate-200 font-semibold text-sm transition-colors cursor-pointer"
              >
                <LayoutGrid className="w-4 h-4" />
                Choose New Category
              </button>

              <button
                type="button"
                onClick={handleShareScore}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border font-semibold text-sm transition-all cursor-pointer ${
                  copied
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 hover:border-emerald-400 text-slate-800 dark:text-slate-200'
                }`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                {copied ? 'Copied to Clipboard!' : 'Share Score'}
              </button>

              <button
                type="button"
                onClick={onViewLeaderboard}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10 transition-colors cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                History
              </button>
            </div>
          </div>

          {/* Score Ring */}
          <div className="shrink-0 flex flex-col items-center justify-center p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-950/60 min-w-[180px]">
            <span className="text-5xl font-black tracking-tight bg-gradient-to-br from-indigo-500 to-emerald-500 bg-clip-text text-transparent">
              {attempt.percentage}%
            </span>
            <span className="mt-1 text-sm font-semibold text-slate-600 dark:text-slate-400">
              {attempt.correctCount} of {attempt.totalQuestions} correct
            </span>
          </div>
        </div>

        {/* Stat Grid */}
        <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800/80">
          <div className="rounded-2xl p-4 bg-emerald-500/10 border border-emerald-500/20">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Correct
            </div>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {attempt.correctCount}
            </p>
          </div>

          <div className="rounded-2xl p-4 bg-rose-500/10 border border-rose-500/20">
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs font-semibold">
              <XCircle className="w-4 h-4" />
              Incorrect
            </div>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {attempt.incorrectCount}
            </p>
          </div>

          <div className="rounded-2xl p-4 bg-amber-500/10 border border-amber-500/20">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-xs font-semibold">
              <HelpCircle className="w-4 h-4" />
              Unanswered
            </div>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {attempt.unansweredCount}
            </p>
          </div>

          <div className="rounded-2xl p-4 bg-indigo-500/10 border border-indigo-500/20">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-xs font-semibold">
              <Clock className="w-4 h-4" />
              Total Time
            </div>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {formatDuration(attempt.totalTimeSeconds)}
            </p>
          </div>
        </div>
      </section>

      {/* Detailed Review Accordion */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Detailed Question Review
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Inspect your answers, correct solutions, and explanations.
            </p>
          </div>

          <button
            type="button"
            onClick={toggleExpandAll}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 hover:border-indigo-400 transition-colors cursor-pointer"
          >
            {allExpanded ? 'Collapse All' : 'Expand All'}
          </button>
        </div>

        <div className="space-y-3">
          {records.map((rec, idx) => {
            const itemKey = `${rec.questionId}-${idx}`;
            const isOpen = Boolean(expandedIds[itemKey]);
            const userAnswerText =
              rec.selectedIndex !== null ? rec.options[rec.selectedIndex] : null;
            const correctAnswerText = rec.options[rec.correctIndex];

            return (
              <div
                key={itemKey}
                className="glass-card rounded-2xl overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(itemKey)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-100/50 dark:hover:bg-slate-800/30 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        rec.isCorrect
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : rec.timedOut
                            ? 'bg-amber-500/15 text-amber-500'
                            : 'bg-rose-500/15 text-rose-500'
                      }`}
                    >
                      {rec.isCorrect ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : rec.timedOut ? (
                        <Clock className="w-4 h-4" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                    </span>

                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Question {idx + 1} • {rec.difficulty} • {rec.timeSpentSeconds}s
                      </p>
                      <p className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                        {rec.prompt}
                      </p>
                    </div>
                  </div>

                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-2 border-t border-slate-200/70 dark:border-slate-800/70 space-y-3.5 text-sm">
                        <p className="font-medium text-slate-800 dark:text-slate-100">
                          {rec.prompt}
                        </p>

                        {rec.codeSnippet && (
                          <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-100 border border-slate-800 text-xs overflow-x-auto">
                            <code>{rec.codeSnippet}</code>
                          </pre>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div
                            className={`p-3 rounded-xl border ${
                              rec.isCorrect
                                ? 'bg-emerald-500/10 border-emerald-500/30'
                                : rec.timedOut
                                  ? 'bg-amber-500/10 border-amber-500/30'
                                  : 'bg-rose-500/10 border-rose-500/30'
                            }`}
                          >
                            <p className="text-xs font-semibold uppercase tracking-wider opacity-75">
                              Your Answer
                            </p>
                            <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                              {userAnswerText ?? 'Unanswered (Time expired)'}
                            </p>
                          </div>

                          <div className="p-3 rounded-xl border bg-emerald-500/10 border-emerald-500/30">
                            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                              Correct Answer
                            </p>
                            <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                              {correctAnswerText}
                            </p>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 leading-relaxed">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            Explanation:{' '}
                          </span>
                          {rec.explanation}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </motion.div>
  );
}
