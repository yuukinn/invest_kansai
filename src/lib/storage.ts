import { WatchlistItem, PortfolioItem, QuizProgress } from "./types";

const KEYS = {
  watchlist: "kabu-watchlist",
  portfolio: "kabu-portfolio",
  quizProgress: "kabu-quiz-progress",
} as const;

function get<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function set(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    alert("保存容量の上限に達しました。不要なデータを削除してください。");
  }
}

// Watchlist
export function getWatchlist(): WatchlistItem[] {
  return get<WatchlistItem[]>(KEYS.watchlist, []);
}

export function saveWatchlist(items: WatchlistItem[]): void {
  set(KEYS.watchlist, items);
}

// Portfolio
export function getPortfolio(): PortfolioItem[] {
  return get<PortfolioItem[]>(KEYS.portfolio, []);
}

export function savePortfolio(items: PortfolioItem[]): void {
  set(KEYS.portfolio, items);
}

// Quiz Progress
export function getQuizProgress(): QuizProgress {
  return get<QuizProgress>(KEYS.quizProgress, {
    totalAnswered: 0,
    correctCount: 0,
    wrongQuestionIds: [],
  });
}

export function saveQuizProgress(progress: QuizProgress): void {
  set(KEYS.quizProgress, progress);
}
