export type CategoryId =
  | 'web-dev'
  | 'c-programming'
  | 'computer-science'
  | 'general-knowledge'
  | 'custom';

export type CoreCategoryId = Exclude<CategoryId, 'custom'>;

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type QuestionCount = 5 | 10 | 15;

export type QuizViewMode = 'home' | 'quiz' | 'results' | 'leaderboard';

export type ThemeMode = 'dark' | 'light';

export interface Question {
  id: string;
  category: CategoryId;
  difficulty: Difficulty;
  prompt: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface ShuffledQuestion {
  id: string;
  category: CategoryId;
  difficulty: Difficulty;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AnswerRecord {
  questionId: string;
  prompt: string;
  codeSnippet?: string;
  category: CategoryId;
  difficulty: Difficulty;
  options: string[];
  correctIndex: number;
  selectedIndex: number | null;
  isCorrect: boolean;
  timedOut: boolean;
  timeSpentSeconds: number;
  explanation: string;
}

export interface QuizConfig {
  category: CategoryId;
  difficulty: Difficulty;
  questionCount: QuestionCount;
  customCategories: CoreCategoryId[];
  includeUserQuestions: boolean;
}

export interface QuizAttempt {
  id: string;
  timestamp: number;
  category: CategoryId;
  difficulty: Difficulty;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  percentage: number;
  totalTimeSeconds: number;
  badgeTitle: string;
}

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortDescription: string;
  badgeClass: string;
  iconBgClass: string;
}

export interface PerformanceBadge {
  title: string;
  subtitle: string;
  colorClass: string;
}
