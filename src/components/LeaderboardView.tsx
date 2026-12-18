import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BarChart3,
  Clock,
  Play,
  Trash2,
  Trophy,
} from 'lucide-react';
import { CATEGORIES, getCategoryName } from '../data/questions';
import type { CategoryId, QuizAttempt } from '../types/quiz';
import { formatDuration } from '../utils/quizLogic';
import { CategoryIcon } from './CategoryIcon';

interface LeaderboardViewProps {
  history: QuizAttempt[];
  onDeleteAttempt: (attemptId: string) => void;
  onClearHistory: () => void;
  onStartNewQuiz: () => void;
}

type SortMode = 'recent' | 'score';

export function LeaderboardView({
  history,
  onDeleteAttempt,
  onClearHistory,
  onStartNewQuiz,
}: LeaderboardViewProps) {
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [confirmClear, setConfirmClear] = useState(false);

  const stats = useMemo(() => {
    if (history.length === 0) {
      return {
        totalAttempts: 0,
        bestScore: 0,
        averageScore: 0,
        totalQuestionsAnswered: 0,
      };
    }

    const bestScore = history.reduce((max, item) => Math.max(max, item.percentage), 0);
    const averageScore = Math.round(
      history.reduce((sum, item) => sum + item.percentage, 0) / history.length,
    );
    const totalQuestionsAnswered = history.reduce(
      (sum, item) => sum + item.totalQuestions,
      0,
    );

    return {
      totalAttempts: history.length,
      bestScore,
      averageScore,
      totalQuestionsAnswered,
    };
  }, [history]);

  const categoryHighScores = useMemo(() => {
    const map = new Map<CategoryId, QuizAttempt>();
    for (const attempt of history) {
      const existing = map.get(attempt.category);
      if (
        !existing ||
        attempt.percentage > existing.percentage ||
        (attempt.percentage === existing.percentage &&
          attempt.totalTimeSeconds < existing.totalTimeSeconds)
      ) {
        map.set(attempt.category, attempt);
      }
    }
    return map;
  }, [history]);

  const sortedHistory = useMemo(() => {
    const copy = [...history];
    if (sortMode === 'score') {
      return copy.sort((a, b) => {
        if (b.percentage !== a.percentage) return b.percentage - a.percentage;
        return a.totalTimeSeconds - b.totalTimeSeconds;
      });
    }
    return copy.sort((a, b) => b.timestamp - a.timestamp);
  }, [history, sortMode]);

  const formatDate = (timestamp: number): string => {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      className="space-y-8 pb-14"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Trophy className="w-7 h-7 text-amber-500" />
            Leaderboard & History
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Personal high scores and past quiz attempts saved in your browser.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {history.length > 0 && (
            confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-rose-500 hover:border-rose-500/40 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear History
              </button>
            )
          )}

          <button
            type="button"
            onClick={onStartNewQuiz}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            New Quiz
          </button>
        </div>
      </div>

      {/* Empty State */}
      {history.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center">
            <BarChart3 className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              No quiz attempts recorded yet
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              Complete your first quiz to unlock category high scores, accuracy tracking, and
              session history.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartNewQuiz}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Take Your First Quiz
          </button>
        </div>
      ) : (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Quizzes Taken
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
                {stats.totalAttempts}
              </p>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Personal Best
              </p>
              <p className="mt-2 text-3xl font-extrabold text-emerald-500">
                {stats.bestScore}%
              </p>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Average Accuracy
              </p>
              <p className="mt-2 text-3xl font-extrabold text-indigo-500">
                {stats.averageScore}%
              </p>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Questions Answered
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
                {stats.totalQuestionsAnswered}
              </p>
            </div>
          </div>

          {/* Category High Scores */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              High Scores by Category
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CATEGORIES.map((cat) => {
                const best = categoryHighScores.get(cat.id);
                return (
                  <div
                    key={cat.id}
                    className="glass-card rounded-2xl p-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cat.iconBgClass} text-white flex items-center justify-center shrink-0`}
                      >
                        <CategoryIcon category={cat.id} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
                          {cat.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {best
                            ? `${best.correctCount}/${best.totalQuestions} • ${formatDuration(best.totalTimeSeconds)}`
                            : 'No attempts yet'}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      {best ? (
                        <span className="text-lg font-extrabold text-emerald-500">
                          {best.percentage}%
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-slate-400">—</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Attempt History List */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Attempt History
              </h2>

              <div className="inline-flex p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setSortMode('recent')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    sortMode === 'recent'
                      ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Most Recent
                </button>
                <button
                  type="button"
                  onClick={() => setSortMode('score')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    sortMode === 'score'
                      ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Highest Score
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {sortedHistory.map((item, idx) => (
                <div
                  key={item.id}
                  className="glass-card rounded-2xl p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                          {getCategoryName(item.category)}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {item.difficulty}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                          <Award className="w-3 h-3" />
                          {item.badgeTitle}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-3">
                        <span>{formatDate(item.timestamp)}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDuration(item.totalTimeSeconds)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <div className="text-left sm:text-right">
                      <p
                        className={`text-xl font-extrabold ${
                          item.percentage >= 75
                            ? 'text-emerald-500'
                            : item.percentage >= 50
                              ? 'text-indigo-500'
                              : 'text-rose-500'
                        }`}
                      >
                        {item.percentage}%
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.correctCount}/{item.totalQuestions} correct
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteAttempt(item.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      aria-label="Delete attempt"
                      title="Delete attempt"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </motion.div>
  );
}
