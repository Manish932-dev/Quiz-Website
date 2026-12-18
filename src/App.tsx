import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { CustomQuizModal } from './components/CustomQuizModal';
import { HomeView } from './components/HomeView';
import { LeaderboardView } from './components/LeaderboardView';
import { Navbar } from './components/Navbar';
import { QuizView } from './components/QuizView';
import { ResultsView } from './components/ResultsView';
import { CORE_CATEGORY_IDS, SAMPLE_QUESTIONS } from './data/questions';
import type {
  AnswerRecord,
  Question,
  QuizAttempt,
  QuizConfig,
  QuizViewMode,
  ShuffledQuestion,
  ThemeMode,
} from './types/quiz';
import { buildQuizSession, getPerformanceBadge } from './utils/quizLogic';
import {
  clearQuizHistory,
  deleteQuizAttempt,
  loadCustomQuestions,
  loadQuizHistory,
  loadThemePreference,
  saveCustomQuestions,
  saveQuizAttempt,
  saveThemePreference,
} from './utils/storage';

interface ActiveSession {
  sessionId: string;
  config: QuizConfig;
  questions: ShuffledQuestion[];
  paddedFromOtherDifficulties: boolean;
}

interface CompletedResults {
  attempt: QuizAttempt;
  records: AnswerRecord[];
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemePreference());
  const [view, setView] = useState<QuizViewMode>('home');
  const [history, setHistory] = useState<QuizAttempt[]>(() => loadQuizHistory());
  const [customQuestions, setCustomQuestions] = useState<Question[]>(() =>
    loadCustomQuestions(),
  );
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  const [config, setConfig] = useState<QuizConfig>({
    category: 'web-dev',
    difficulty: 'Medium',
    questionCount: 10,
    customCategories: [...CORE_CATEGORY_IDS],
    includeUserQuestions: true,
  });

  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [completedResults, setCompletedResults] = useState<CompletedResults | null>(null);

  // Sync dark class on <html> and persist theme preference
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemePreference(theme);
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleStartQuiz = useCallback(
    (overrideConfig?: QuizConfig) => {
      const targetConfig = overrideConfig ?? config;
      const { questions, paddedFromOtherDifficulties } = buildQuizSession(
        SAMPLE_QUESTIONS,
        customQuestions,
        targetConfig,
      );

      if (questions.length === 0) return;

      setActiveSession({
        sessionId: `session-${Date.now()}`,
        config: targetConfig,
        questions,
        paddedFromOtherDifficulties,
      });
      setCompletedResults(null);
      setView('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [config, customQuestions],
  );

  const handleCompleteQuiz = useCallback(
    (records: AnswerRecord[], totalTimeSeconds: number) => {
      if (!activeSession) return;

      const totalQuestions = records.length;
      const correctCount = records.filter((r) => r.isCorrect).length;
      const unansweredCount = records.filter((r) => r.selectedIndex === null).length;
      const incorrectCount = totalQuestions - correctCount - unansweredCount;
      const percentage =
        totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
      const badge = getPerformanceBadge(percentage);

      const attempt: QuizAttempt = {
        id: `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: Date.now(),
        category: activeSession.config.category,
        difficulty: activeSession.config.difficulty,
        totalQuestions,
        correctCount,
        incorrectCount,
        unansweredCount,
        percentage,
        totalTimeSeconds,
        badgeTitle: badge.title,
      };

      const updatedHistory = saveQuizAttempt(attempt);
      setHistory(updatedHistory);
      setCompletedResults({ attempt, records });
      setView('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeSession],
  );

  const handleRetryQuiz = useCallback(() => {
    if (activeSession) {
      handleStartQuiz(activeSession.config);
    } else {
      handleStartQuiz();
    }
  }, [activeSession, handleStartQuiz]);

  const handleAddCustomQuestion = useCallback((question: Question) => {
    setCustomQuestions((prev) => {
      const updated = [question, ...prev];
      saveCustomQuestions(updated);
      return updated;
    });
  }, []);

  const handleDeleteCustomQuestion = useCallback((questionId: string) => {
    setCustomQuestions((prev) => {
      const updated = prev.filter((q) => q.id !== questionId);
      saveCustomQuestions(updated);
      return updated;
    });
  }, []);

  const handleDeleteAttempt = useCallback((attemptId: string) => {
    setHistory(deleteQuizAttempt(attemptId));
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory(clearQuizHistory());
  }, []);

  const handleNavigate = useCallback((nextView: QuizViewMode) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 bg-grid-pattern text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <Navbar
        currentView={view}
        onNavigate={handleNavigate}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        historyCount={history.length}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <HomeView
              key="home"
              config={config}
              allQuestions={SAMPLE_QUESTIONS}
              customQuestions={customQuestions}
              history={history}
              onChangeConfig={setConfig}
              onStartQuiz={handleStartQuiz}
              onOpenCustomModal={() => setIsCustomModalOpen(true)}
              onOpenLeaderboard={() => handleNavigate('leaderboard')}
            />
          )}

          {view === 'quiz' && activeSession && (
            <QuizView
              key={activeSession.sessionId}
              questions={activeSession.questions}
              paddedFromOtherDifficulties={activeSession.paddedFromOtherDifficulties}
              onCompleteQuiz={handleCompleteQuiz}
              onQuitQuiz={() => handleNavigate('home')}
            />
          )}

          {view === 'results' && completedResults && (
            <ResultsView
              key={completedResults.attempt.id}
              attempt={completedResults.attempt}
              records={completedResults.records}
              onRetryQuiz={handleRetryQuiz}
              onChooseNewCategory={() => handleNavigate('home')}
              onViewLeaderboard={() => handleNavigate('leaderboard')}
            />
          )}

          {view === 'leaderboard' && (
            <LeaderboardView
              key="leaderboard"
              history={history}
              onDeleteAttempt={handleDeleteAttempt}
              onClearHistory={handleClearHistory}
              onStartNewQuiz={() => handleNavigate('home')}
            />
          )}
        </AnimatePresence>
      </main>

      <CustomQuizModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        selectedCategories={config.customCategories}
        onChangeCategories={(categories) =>
          setConfig((prev) => ({ ...prev, customCategories: categories }))
        }
        includeUserQuestions={config.includeUserQuestions}
        onToggleIncludeUserQuestions={(include) =>
          setConfig((prev) => ({ ...prev, includeUserQuestions: include }))
        }
        customQuestions={customQuestions}
        onAddCustomQuestion={handleAddCustomQuestion}
        onDeleteCustomQuestion={handleDeleteCustomQuestion}
      />
    </div>
  );
}

export default App;
