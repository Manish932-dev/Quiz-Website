import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Keyboard,
  LogOut,
  XCircle,
} from 'lucide-react';
import { getCategoryName } from '../data/questions';
import type { AnswerRecord, ShuffledQuestion } from '../types/quiz';

const QUESTION_TIME_SECONDS = 20;

interface QuizViewProps {
  questions: ShuffledQuestion[];
  paddedFromOtherDifficulties: boolean;
  onCompleteQuiz: (records: AnswerRecord[], totalTimeSeconds: number) => void;
  onQuitQuiz: () => void;
}

export function QuizView({
  questions,
  paddedFromOtherDifficulties,
  onCompleteQuiz,
  onQuitQuiz,
}: QuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_SECONDS);
  const [isRevealed, setIsRevealed] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;
  const isLastQuestion = currentIndex === totalQuestions - 1;

  // Countdown timer per question
  useEffect(() => {
    if (isRevealed) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setIsRevealed(true);
          setTimedOut(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [currentIndex, isRevealed]);

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (isRevealed || !currentQuestion) return;
      setSelectedOption(optionIndex);
      setIsRevealed(true);
      setTimedOut(false);
    },
    [isRevealed, currentQuestion],
  );

  const handleNext = useCallback(() => {
    if (!isRevealed || !currentQuestion) return;

    const timeSpent = QUESTION_TIME_SECONDS - timeLeft;
    const isCorrect = selectedOption !== null && selectedOption === currentQuestion.correctIndex;

    const record: AnswerRecord = {
      questionId: currentQuestion.id,
      prompt: currentQuestion.prompt,
      codeSnippet: currentQuestion.codeSnippet,
      category: currentQuestion.category,
      difficulty: currentQuestion.difficulty,
      options: currentQuestion.options,
      correctIndex: currentQuestion.correctIndex,
      selectedIndex: selectedOption,
      isCorrect,
      timedOut,
      timeSpentSeconds: timeSpent,
      explanation: currentQuestion.explanation,
    };

    const updatedAnswers = [...answers, record];

    if (isLastQuestion) {
      const totalTime = updatedAnswers.reduce((sum, r) => sum + r.timeSpentSeconds, 0);
      onCompleteQuiz(updatedAnswers, totalTime);
      return;
    }

    setAnswers(updatedAnswers);
    setCurrentIndex((prev) => prev + 1);
    setSelectedOption(null);
    setIsRevealed(false);
    setTimedOut(false);
    setTimeLeft(QUESTION_TIME_SECONDS);
  }, [
    isRevealed,
    currentQuestion,
    timeLeft,
    selectedOption,
    timedOut,
    answers,
    isLastQuestion,
    onCompleteQuiz,
  ]);

  // Keyboard shortcuts: 1-4 to answer, Enter for next
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (!isRevealed && ['1', '2', '3', '4'].includes(event.key)) {
        event.preventDefault();
        const optionIdx = Number(event.key) - 1;
        if (currentQuestion && optionIdx < currentQuestion.options.length) {
          handleSelectOption(optionIdx);
        }
      } else if (isRevealed && event.key === 'Enter') {
        event.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isRevealed, currentQuestion, handleSelectOption, handleNext]);

  if (!currentQuestion) return null;

  const progressPercentage = ((currentIndex + 1) / totalQuestions) * 100;
  const timerPercentage = (timeLeft / QUESTION_TIME_SECONDS) * 100;
  const isTimerWarning = timeLeft <= 5 && !isRevealed;
  const isCorrectSelection =
    selectedOption !== null && selectedOption === currentQuestion.correctIndex;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="max-w-3xl mx-auto space-y-5 pb-12"
    >
      {/* Top Progress & Timer Bar */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25">
              {getCategoryName(currentQuestion.category)}
            </span>
            <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {currentQuestion.difficulty}
            </span>
            {paddedFromOtherDifficulties && currentIndex === 0 && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                (Mixed difficulties)
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Countdown Timer Pill */}
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-sm font-bold border transition-colors ${
                isTimerWarning
                  ? 'bg-rose-500/15 border-rose-500/50 text-rose-500 animate-pulse'
                  : timeLeft === 0
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-500'
                    : 'bg-slate-100 dark:bg-slate-800/90 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{timeLeft}s</span>
            </div>

            <button
              type="button"
              onClick={onQuitQuiz}
              className="p-2 rounded-xl text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
              title="Exit quiz"
              aria-label="Exit quiz"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Question Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-600 dark:text-slate-300">
              Question {currentIndex + 1} of {totalQuestions}
            </span>
            <span className="text-indigo-600 dark:text-indigo-400">
              {Math.round(progressPercentage)}%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500"
              initial={false}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Subtle Per-Question Timer Drain Bar */}
        <div className="h-1 w-full rounded-full bg-slate-200/70 dark:bg-slate-800/70 overflow-hidden">
          <div
            className={`h-full transition-all duration-1000 ease-linear ${
              isTimerWarning
                ? 'bg-rose-500'
                : 'bg-indigo-400 dark:bg-indigo-500/80'
            }`}
            style={{ width: `${timerPercentage}%` }}
          />
        </div>
      </div>

      {/* Question Card with Smooth Transition */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${currentQuestion.id}-${currentIndex}`}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          className="glass-card rounded-3xl p-6 sm:p-8 space-y-6"
        >
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
              {currentQuestion.prompt}
            </h2>

            {currentQuestion.codeSnippet && (
              <pre className="p-4 rounded-2xl bg-slate-950 text-slate-100 border border-slate-800 text-xs sm:text-sm overflow-x-auto leading-relaxed">
                <code>{currentQuestion.codeSnippet}</code>
              </pre>
            )}
          </div>

          {/* 4 Multiple Choice Options */}
          <div className="grid grid-cols-1 gap-3">
            {currentQuestion.options.map((optionText, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectOption = idx === currentQuestion.correctIndex;

              let containerStyle =
                'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 text-slate-800 dark:text-slate-100';
              let badgeStyle =
                'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700';

              if (isRevealed) {
                if (isCorrectOption) {
                  containerStyle =
                    'border-emerald-500 bg-emerald-500/15 text-emerald-950 dark:text-emerald-100 ring-1 ring-emerald-500/40';
                  badgeStyle =
                    'bg-emerald-500 border-emerald-500 text-white';
                } else if (isSelected && !isCorrectOption) {
                  containerStyle =
                    'border-rose-500 bg-rose-500/15 text-rose-950 dark:text-rose-100 ring-1 ring-rose-500/40';
                  badgeStyle =
                    'bg-rose-500 border-rose-500 text-white';
                } else {
                  containerStyle =
                    'border-slate-200/70 dark:border-slate-800/70 bg-slate-100/40 dark:bg-slate-900/30 text-slate-500 dark:text-slate-500 opacity-70';
                }
              }

              return (
                <button
                  key={`${currentQuestion.id}-opt-${idx}`}
                  type="button"
                  disabled={isRevealed}
                  onClick={() => handleSelectOption(idx)}
                  className={`group w-full flex items-center justify-between gap-4 p-4 rounded-2xl border text-left transition-all ${
                    isRevealed ? 'cursor-default' : 'cursor-pointer active:scale-[0.995]'
                  } ${containerStyle}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl border text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${badgeStyle}`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-sm sm:text-base font-medium break-words">
                      {optionText}
                    </span>
                  </div>

                  {isRevealed && isCorrectOption && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  )}
                  {isRevealed && isSelected && !isCorrectOption && (
                    <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Feedback Banner */}
          <AnimatePresence>
            {isRevealed && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.2 }}
                className={`rounded-2xl p-4 border flex items-start gap-3 ${
                  timedOut
                    ? 'bg-amber-500/10 border-amber-500/35 text-amber-900 dark:text-amber-200'
                    : isCorrectSelection
                      ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-900 dark:text-emerald-200'
                      : 'bg-rose-500/10 border-rose-500/35 text-rose-900 dark:text-rose-200'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {timedOut ? (
                    <AlertCircle className="w-5 h-5 text-amber-500" />
                  ) : isCorrectSelection ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-500" />
                  )}
                </div>
                <div className="space-y-1 text-sm">
                  <p className="font-bold">
                    {timedOut
                      ? "Time's up!"
                      : isCorrectSelection
                        ? 'Correct!'
                        : 'Incorrect'}
                  </p>
                  <p className="opacity-90 leading-relaxed">
                    {currentQuestion.explanation}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer: Shortcut Hint + Next Question Button */}
          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Keyboard className="w-4 h-4 shrink-0" />
              <span>
                Keys <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-[11px]">1</kbd>–
                <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-[11px]">4</kbd> to answer •{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-[11px]">Enter</kbd> for next
              </span>
            </div>

            <button
              type="button"
              disabled={!isRevealed}
              onClick={handleNext}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 dark:disabled:text-slate-500 text-white font-semibold transition-all cursor-pointer disabled:cursor-not-allowed shadow-md shadow-indigo-500/20 disabled:shadow-none"
            >
              <span>{isLastQuestion ? 'Finish & View Results' : 'Next Question'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
