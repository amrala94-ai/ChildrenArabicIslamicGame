import { useState } from 'react';
import { GameContext } from './GameContext';
import { useGameLifecycle } from './hooks/useGameLifecycle';
import { GameHeader } from './components/GameHeader';
import { GameCompleteModal } from './components/GameCompleteModal';
import type { GameContextValue, GameResult } from '@/features/games/types';

interface GameShellProps {
  title: string;
  progress?: number;
  children: (ctx: GameContextValue) => React.ReactNode;
  onComplete?: (result: GameResult) => void;
  onExit: () => void;
}

export function GameShell({ title, progress, children, onComplete, onExit }: GameShellProps) {
  const lifecycle = useGameLifecycle();
  const [finalResult, setFinalResult] = useState<GameResult | null>(null);

  const ctx: GameContextValue = {
    state: lifecycle.state,
    score: lifecycle.score,
    maxScore: lifecycle.maxScore,
    elapsedSeconds: lifecycle.elapsedSeconds,
    start: lifecycle.start,
    pause: lifecycle.pause,
    resume: lifecycle.resume,
    complete: (result: GameResult) => {
      lifecycle.complete(result);
      setFinalResult(result);
      onComplete?.(result);
    },
    replay: () => {
      lifecycle.replay();
      setFinalResult(null);
    },
    addScore: lifecycle.addScore,
    addMistake: lifecycle.addMistake,
  };

  return (
    <GameContext.Provider value={ctx}>
      <div className="min-h-screen flex flex-col">
        <GameHeader
          title={title}
          score={lifecycle.score}
          elapsedSeconds={lifecycle.elapsedSeconds}
          progress={progress}
          onExit={onExit}
        />

        <main className="flex-1 flex flex-col p-4">
          {children(ctx)}
        </main>

        {finalResult && lifecycle.state === 'completed' && (
          <GameCompleteModal
            result={finalResult}
            onReplay={() => {
              lifecycle.replay();
              setFinalResult(null);
            }}
            onExit={onExit}
          />
        )}
      </div>
    </GameContext.Provider>
  );
}
