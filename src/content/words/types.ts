export type WordCategory =
  | 'animals'
  | 'colors'
  | 'food'
  | 'family'
  | 'body-parts'
  | 'nature'
  | 'household'
  | 'clothing';

export interface WordEntry {
  id: string;
  arabic: string;
  transliteration: string;
  english: string;
  category: WordCategory;
  difficulty: 1 | 2 | 3;
  imageUrl: string;
  plural?: string;
  gender?: 'masculine' | 'feminine';
}
