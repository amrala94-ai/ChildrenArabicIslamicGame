import type { ComponentType } from 'react';

export type GameCategory = 'letters' | 'numbers' | 'words-saying' | 'words-hearing' | 'reading' | 'islamic';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type GameMechanic =
  | 'multiple-choice'
  | 'matching'
  | 'drag-and-drop'
  | 'tracing'
  | 'memory-cards'
  | 'sorting'
  | 'fill-in-blank'
  | 'listen-and-choose'
  | 'speak-and-check'
  | 'puzzle'
  | 'coloring'
  | 'bingo'
  | 'tap-target';

export interface GameDefinition {
  id: string;
  title: string;
  category: GameCategory;
  subcategory: string;
  difficulty: Difficulty;
  mechanic: GameMechanic;
  description: string;
  thumbnailIcon: string;
  estimatedDurationSeconds: number;
  prerequisites?: string[];
  Component: ComponentType<GameProps>;
}

export interface GameProps {
  onComplete: (result: GameResult) => void;
  onExit: () => void;
  difficulty: Difficulty;
  config: Record<string, unknown>;
}

export interface GameResult {
  score: number;
  maxScore: number;
  stars: 1 | 2 | 3;
  accuracy: number;
  durationSeconds: number;
  mistakes: string[];
  completedAt: number;
}

export type GameLifecycleState = 'idle' | 'instructions' | 'playing' | 'paused' | 'completed';

export interface GameContextValue {
  state: GameLifecycleState;
  score: number;
  maxScore: number;
  elapsedSeconds: number;
  start: () => void;
  pause: () => void;
  resume: () => void;
  complete: (result: GameResult) => void;
  replay: () => void;
  addScore: (points: number) => void;
  addMistake: (item: string) => void;
}
