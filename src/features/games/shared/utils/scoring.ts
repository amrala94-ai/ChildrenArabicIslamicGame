import type { GameResult } from '@/features/games/types';

export function calculateStars(accuracy: number): 1 | 2 | 3 {
  if (accuracy >= 0.85) return 3;
  if (accuracy >= 0.6) return 2;
  return 1;
}

export function createGameResult(params: {
  score: number;
  maxScore: number;
  accuracy: number;
  durationSeconds: number;
  mistakes: string[];
}): GameResult {
  return {
    score: params.score,
    maxScore: params.maxScore,
    stars: calculateStars(params.accuracy),
    accuracy: params.accuracy,
    durationSeconds: params.durationSeconds,
    mistakes: params.mistakes,
    completedAt: Date.now(),
  };
}
