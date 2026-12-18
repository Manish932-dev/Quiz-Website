import type { Question, QuizAttempt, ThemeMode } from '../types/quiz';

const HISTORY_STORAGE_KEY = 'pulsequiz_history_v1';
const THEME_STORAGE_KEY = 'pulsequiz_theme_v1';
const CUSTOM_QUESTIONS_STORAGE_KEY = 'pulsequiz_custom_questions_v1';

function isValidAttempt(item: unknown): item is QuizAttempt {
  if (typeof item !== 'object' || item === null) return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.timestamp === 'number' &&
    typeof candidate.category === 'string' &&
    typeof candidate.difficulty === 'string' &&
    typeof candidate.totalQuestions === 'number' &&
    typeof candidate.correctCount === 'number' &&
    typeof candidate.percentage === 'number' &&
    typeof candidate.totalTimeSeconds === 'number'
  );
}

function isValidQuestion(item: unknown): item is Question {
  if (typeof item !== 'object' || item === null) return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.category === 'string' &&
    typeof candidate.difficulty === 'string' &&
    typeof candidate.prompt === 'string' &&
    Array.isArray(candidate.options) &&
    candidate.options.length === 4 &&
    typeof candidate.correctIndex === 'number' &&
    typeof candidate.explanation === 'string'
  );
}

export function loadQuizHistory(): QuizAttempt[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidAttempt).sort((a, b) => b.timestamp - a.timestamp);
  } catch {
    return [];
  }
}

export function saveQuizAttempt(attempt: QuizAttempt): QuizAttempt[] {
  const existing = loadQuizHistory();
  const updated = [attempt, ...existing].slice(0, 50);
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return updated;
}

export function deleteQuizAttempt(attemptId: string): QuizAttempt[] {
  const existing = loadQuizHistory();
  const updated = existing.filter((item) => item.id !== attemptId);
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return updated;
}

export function clearQuizHistory(): QuizAttempt[] {
  try {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return [];
}

export function loadThemePreference(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'dark';
}

export function saveThemePreference(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

export function loadCustomQuestions(): Question[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_QUESTIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidQuestion);
  } catch {
    return [];
  }
}

export function saveCustomQuestions(questions: Question[]): void {
  try {
    window.localStorage.setItem(CUSTOM_QUESTIONS_STORAGE_KEY, JSON.stringify(questions));
  } catch {
    // Ignore storage errors
  }
}
