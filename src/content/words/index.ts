import type { WordEntry, WordCategory } from './types';
import { ANIMALS } from './animals';
import { COLORS } from './colors';

export type { WordEntry, WordCategory };
export { ANIMALS, COLORS };

const wordMap: Record<string, WordEntry[]> = {
  animals: ANIMALS,
  colors: COLORS,
};

export function getWordsByCategory(category: string): WordEntry[] {
  return wordMap[category] ?? [];
}

export function getAllWords(): WordEntry[] {
  return Object.values(wordMap).flat();
}

export function getWordById(id: string): WordEntry | undefined {
  return getAllWords().find((w) => w.id === id);
}

export function getWordsByDifficulty(difficulty: 1 | 2 | 3): WordEntry[] {
  return getAllWords().filter((w) => w.difficulty === difficulty);
}
