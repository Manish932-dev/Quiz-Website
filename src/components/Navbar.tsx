import { Home, Moon, Sun, Trophy, Zap } from 'lucide-react';
import type { QuizViewMode, ThemeMode } from '../types/quiz';

interface NavbarProps {
  currentView: QuizViewMode;
  onNavigate: (view: QuizViewMode) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  historyCount: number;
}

export function Navbar({
  currentView,
  onNavigate,
  theme,
  onToggleTheme,
  historyCount,
}: NavbarProps) {
  const isQuizActive = currentView === 'quiz';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/75 dark:bg-slate-950/75 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 group focus:outline-none"
          aria-label="PulseQuiz Home"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform">
            <Zap className="w-5 h-5 fill-current" />
          </div>
          <div className="text-left">
            <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">
              Pulse<span className="text-indigo-500 dark:text-indigo-400">Quiz</span>
            </span>
          </div>
        </button>

        {/* Navigation & Theme Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          <nav className="flex items-center gap-1 sm:gap-1.5 bg-slate-100/90 dark:bg-slate-900/90 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                currentView === 'home' || isQuizActive || currentView === 'results'
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Home className="w-4 h-4" />
              <span className="hidden xs:inline sm:inline">Quiz</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('leaderboard')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                currentView === 'leaderboard'
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Trophy className="w-4 h-4" />
              <span>Leaderboard</span>
              {historyCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 text-[11px] font-semibold rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                  {historyCount}
                </span>
              )}
            </button>
          </nav>

          <button
            type="button"
            onClick={onToggleTheme}
            className="w-10 h-10 rounded-xl flex items-center justify-center border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 hover:border-indigo-400 dark:hover:border-indigo-500/60 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
