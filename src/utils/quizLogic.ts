import type {
  CategoryId,
  Difficulty,
  PerformanceBadge,
  Question,
  QuizAttempt,
  QuizConfig,
  ShuffledQuestion,
} from '../types/quiz';
import { getCategoryName } from '../data/questions';

/** Fisher-Yates shuffle returning a new array without mutating input. */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

/** Shuffle a single question's 4 options and remap correctIndex accurately. */
export function shuffleQuestionOptions(question: Question): ShuffledQuestion {
  const indexedOptions = question.options.map((text, index) => ({
    text,
    isCorrect: index === question.correctIndex,
  }));
  const shuffled = shuffleArray(indexedOptions);
  const newCorrectIndex = shuffled.findIndex((opt) => opt.isCorrect);

  return {
    id: question.id,
    category: question.category,
    difficulty: question.difficulty,
    prompt: question.prompt,
    codeSnippet: question.codeSnippet,
    options: shuffled.map((opt) => opt.text),
    correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
    explanation: question.explanation,
  };
}

/**
 * Filter questions for the requested config and shuffle both question and option order.
 * If exact difficulty matches are fewer than questionCount, pads from adjacent difficulties
 * within the same category scope so the user always gets a full-length session when possible.
 */
export function buildQuizSession(
  allQuestions: readonly Question[],
  customQuestions: readonly Question[],
  config: QuizConfig,
): { questions: ShuffledQuestion[]; paddedFromOtherDifficulties: boolean } {
  const combinedPool: Question[] =
    config.category === 'custom'
      ? [
          ...(config.includeUserQuestions ? customQuestions : []),
          ...allQuestions.filter((q) =>
            config.customCategories.includes(q.category as Exclude<CategoryId, 'custom'>),
          ),
        ]
      : allQuestions.filter((q) => q.category === config.category);

  const exactMatches = shuffleArray(
    combinedPool.filter((q) => q.difficulty === config.difficulty),
  );

  if (exactMatches.length >= config.questionCount) {
    return {
      questions: exactMatches.slice(0, config.questionCount).map(shuffleQuestionOptions),
      paddedFromOtherDifficulties: false,
    };
  }

  // Order remaining difficulties by proximity to chosen difficulty
  const fallbackOrder: Record<Difficulty, Difficulty[]> = {
    Easy: ['Medium', 'Hard'],
    Medium: ['Easy', 'Hard'],
    Hard: ['Medium', 'Easy'],
  };

  const selectedIds = new Set(exactMatches.map((q) => q.id));
  const padded: Question[] = [...exactMatches];

  for (const fallbackDiff of fallbackOrder[config.difficulty]) {
    if (padded.length >= config.questionCount) break;
    const candidates = shuffleArray(
      combinedPool.filter((q) => q.difficulty === fallbackDiff && !selectedIds.has(q.id)),
    );
    for (const candidate of candidates) {
      if (padded.length >= config.questionCount) break;
      padded.push(candidate);
      selectedIds.add(candidate.id);
    }
  }

  const finalQuestions = shuffleArray(padded)
    .slice(0, config.questionCount)
    .map(shuffleQuestionOptions);

  return {
    questions: finalQuestions,
    paddedFromOtherDifficulties: padded.length > exactMatches.length,
  };
}

export function countMatchingPool(
  allQuestions: readonly Question[],
  customQuestions: readonly Question[],
  config: QuizConfig,
): { exactCount: number; totalInScope: number } {
  const combinedPool: Question[] =
    config.category === 'custom'
      ? [
          ...(config.includeUserQuestions ? customQuestions : []),
          ...allQuestions.filter((q) =>
            config.customCategories.includes(q.category as Exclude<CategoryId, 'custom'>),
          ),
        ]
      : allQuestions.filter((q) => q.category === config.category);

  const exactCount = combinedPool.filter((q) => q.difficulty === config.difficulty).length;
  return {
    exactCount,
    totalInScope: combinedPool.length,
  };
}

export function getPerformanceBadge(percentage: number): PerformanceBadge {
  if (percentage >= 90) {
    return {
      title: 'Grandmaster',
      subtitle: 'Exceptional mastery across the board!',
      colorClass: 'from-amber-400 to-yellow-500 text-slate-950',
    };
  }
  if (percentage >= 75) {
    return {
      title: 'Sharp Mind',
      subtitle: 'Strong command of the core concepts.',
      colorClass: 'from-emerald-400 to-teal-500 text-slate-950',
    };
  }
  if (percentage >= 50) {
    return {
      title: 'Solid Effort',
      subtitle: 'Good foundation with room to level up.',
      colorClass: 'from-indigo-400 to-violet-500 text-white',
    };
  }
  return {
    title: 'Keep Exploring',
    subtitle: 'Review the explanations and run it back!',
    colorClass: 'from-rose-400 to-orange-500 text-white',
  };
}

export function formatDuration(seconds: number): string {
  const safeSeconds = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

export function buildShareSummary(attempt: QuizAttempt): string {
  const categoryLabel = getCategoryName(attempt.category);
  return [
    `PulseQuiz Result — ${attempt.badgeTitle}`,
    `Category: ${categoryLabel} (${attempt.difficulty})`,
    `Score: ${attempt.correctCount}/${attempt.totalQuestions} (${attempt.percentage}%)`,
    `Time: ${formatDuration(attempt.totalTimeSeconds)}`,
    `Correct: ${attempt.correctCount} | Incorrect: ${attempt.incorrectCount} | Unanswered: ${attempt.unansweredCount}`,
  ].join('\n');
}
