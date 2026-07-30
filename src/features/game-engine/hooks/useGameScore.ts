import { useState, useCallback } from 'react';
import type { GameResult } from '@/features/games/types';

interface UseGameScoreOptions {
  totalItems: number;
}

export function useGameScore({ totalItems }: UseGameScoreOptions) {
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [mistakes, setMistakes] = useState<string[]>([]);

  const recordCorrect = useCallback((points = 10) => {
    setCorrect((c) => c + 1);
    return points;
  }, []);

  const recordIncorrect = useCallback((item: string) => {
    setIncorrect((i) => i + 1);
    setMistakes((m) => [...m, item]);
  }, []);

  const calculateResult = useCallback(
    (durationSeconds: number): GameResult => {
      const total = correct + incorrect;
      const accuracy = total > 0 ? correct / total : 0;
      const maxScore = totalItems * 10;
      const score = correct * 10;

      let stars: 1 | 2 | 3 = 1;
      if (accuracy >= 0.85) stars = 3;
      else if (accuracy >= 0.6) stars = 2;

      return {
        score,
        maxScore,
        stars,
        accuracy,
        durationSeconds,
        mistakes,
        completedAt: Date.now(),
      };
    },
    [correct, incorrect, mistakes, totalItems]
  );

  return {
    correct,
    incorrect,
    mistakes,
    recordCorrect,
    recordIncorrect,
    calculateResult,
    progress: totalItems > 0 ? (correct + incorrect) / totalItems : 0,
    isComplete: correct + incorrect >= totalItems,
  };
}
