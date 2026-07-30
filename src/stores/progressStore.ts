import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GameProgress } from '@/services/progress/types';
import { STORAGE_KEYS } from '@/lib/constants';

interface ProgressState {
  progress: Record<string, GameProgress[]>; // keyed by childId
  getProgress: (childId: string) => GameProgress[];
  updateProgress: (childId: string, entry: Partial<GameProgress> & { gameId: string }) => void;
  getGameProgress: (childId: string, gameId: string) => GameProgress | undefined;
  isGameUnlocked: (childId: string, gameId: string, prerequisites: string[]) => boolean;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      progress: {},

      getProgress: (childId) => {
        return get().progress[childId] ?? [];
      },

      updateProgress: (childId, entry) => {
        set((s) => {
          const childProgress = s.progress[childId] ?? [];
          const existing = childProgress.findIndex((p) => p.gameId === entry.gameId);

          const updated: GameProgress =
            existing >= 0
              ? {
                  ...childProgress[existing],
                  bestScore: Math.max(childProgress[existing].bestScore, entry.bestScore ?? 0),
                  maxScore: Math.max(childProgress[existing].maxScore, entry.maxScore ?? 0),
                  bestStars: Math.max(childProgress[existing].bestStars, entry.bestStars ?? 1) as 1 | 2 | 3,
                  timesPlayed: childProgress[existing].timesPlayed + (entry.timesPlayed ?? 1),
                  totalTimeSpentSeconds:
                    childProgress[existing].totalTimeSpentSeconds + (entry.totalTimeSpentSeconds ?? 0),
                  lastPlayedAt: Date.now(),
                  mistakes: [
                    ...new Set([...childProgress[existing].mistakes, ...(entry.mistakes ?? [])]),
                  ],
                  unlocked: childProgress[existing].unlocked || (entry.unlocked ?? false),
                }
              : {
                  gameId: entry.gameId,
                  childId,
                  bestScore: entry.bestScore ?? 0,
                  maxScore: entry.maxScore ?? 0,
                  bestStars: entry.bestStars ?? 1,
                  timesPlayed: entry.timesPlayed ?? 1,
                  totalTimeSpentSeconds: entry.totalTimeSpentSeconds ?? 0,
                  lastPlayedAt: Date.now(),
                  mistakes: entry.mistakes ?? [],
                  unlocked: entry.unlocked ?? true,
                };

          const updatedList = existing >= 0
            ? childProgress.map((p) => (p.gameId === entry.gameId ? updated : p))
            : [...childProgress, updated];

          return {
            progress: { ...s.progress, [childId]: updatedList },
          };
        });
      },

      getGameProgress: (childId, gameId) => {
        return get().progress[childId]?.find((p) => p.gameId === gameId);
      },

      isGameUnlocked: (childId, _gameId, prerequisites) => {
        if (prerequisites.length === 0) return true;
        const childProgress = get().progress[childId] ?? [];
        return prerequisites.every((prereqId) =>
          childProgress.some((p) => p.gameId === prereqId && p.bestStars >= 1)
        );
      },
    }),
    { name: STORAGE_KEYS.PROGRESS }
  )
);
