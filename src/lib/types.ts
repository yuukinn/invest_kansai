export interface WatchlistItem {
  id: string;
  symbol: string;
  name: string;
  memo: string;
  createdAt: string;
}

export interface PortfolioItem {
  id: string;
  symbol: string;
  name: string;
  acquiredDate: string;
  acquiredPrice: number;
  quantity: number;
  memo: string;
  createdAt: string;
}

export interface QuizProgress {
  totalAnswered: number;
  correctCount: number;
  wrongQuestionIds: string[];
}

export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  currency: string;
  priceUsd?: number;
  changeUsd?: number;
}

export interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
}

export interface HistoricalPrice {
  date: string;
  close: number;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  reading: string;
  category: string;
  description: string;
  example: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  choices: string[];
  correctIndex: number;
  termId: string;
}
