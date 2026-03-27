export type Difficulty = 'easy' | 'medium' | 'hard';
export type Screen = 'home' | 'reading' | 'complete';

export interface Word {
  word: string;
  syllables: string[];
  translation: string;
}

export interface Verse {
  book: string;
  bookEn: string;
  chapter: number;
  verse: number;
  fullText: string;
  words: Word[];
}

export interface VerseSet {
  id: string;
  verses: Verse[];
}

export interface LevelData {
  level: Difficulty;
  label: string;
  verseSets: VerseSet[];
}

export interface GameState {
  difficulty: Difficulty;
  currentVerseSetIndex: number;
  screen: Screen;
  elapsedTime: number; // seconds it took to complete
}

export const DIFFICULTY_LABELS: Record<Difficulty, { hebrew: string; english: string; color: string }> = {
  easy: { hebrew: 'קל', english: 'Easy', color: 'bg-emerald-500 hover:bg-emerald-600' },
  medium: { hebrew: 'בינוני', english: 'Medium', color: 'bg-amber-500 hover:bg-amber-600' },
  hard: { hebrew: 'קשה', english: 'Hard', color: 'bg-red-500 hover:bg-red-600' },
};
