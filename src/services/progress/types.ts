export interface GameProgress {
  gameId: string;
  childId: string;
  bestScore: number;
  maxScore: number;
  bestStars: 1 | 2 | 3;
  timesPlayed: number;
  totalTimeSpentSeconds: number;
  lastPlayedAt: number;
  mistakes: string[];
  unlocked: boolean;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  condition: (progress: GameProgress[], profile: { totalStars: number }) => boolean;
}
