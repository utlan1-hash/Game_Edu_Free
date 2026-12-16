export type GameId =
  | 'lucky-wheel'
  | 'duck-race'
  | 'tug-of-war'
  | 'mystery-box'
  | 'golden-bell';

export type NavSection =
  | 'games'
  | 'questions'
  | 'classes'
  | 'tools';

export interface Question {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation?: string;
}

export interface QuestionPack {
  id: string;
  title: string;
  subject: string;
  grade: string;
  updatedAt: string;
  questions: Question[];
  isBuiltin?: boolean;
}

export interface Student {
  id: string;
  name: string;
  points: number;
}

export interface ClassRoster {
  id: string;
  name: string;
  grade: string;
  students: Student[];
}

export interface TeamScore {
  id: string;
  name: string;
  score: number;
  colorKey: 'sky' | 'rose' | 'emerald' | 'amber' | 'violet' | 'teal';
}

export interface GameCatalogItem {
  id: GameId;
  title: string;
  category: string;
  duration: string;
  modeLabel: string;
  summary: string;
  image?: string;
}
