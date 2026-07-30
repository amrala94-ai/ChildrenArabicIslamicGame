import { useParams, useNavigate } from 'react-router-dom';
import { getGameById } from '@/features/games/registry';
import { useProfileStore } from '@/stores/profileStore';
import { useProgressStore } from '@/stores/progressStore';
import type { GameResult } from '@/features/games/types';

export default function GamePage() {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const activeProfileId = useProfileStore((s) => s.activeProfileId);
  const updateProgress = useProgressStore((s) => s.updateProgress);
  const addStars = useProfileStore((s) => s.addStars);

  if (!gameId) {
    return <div className="p-8 text-center text-ink/60">لم يتم تحديد لعبة</div>;
  }

  const game = getGameById(gameId);

  if (!game) {
    return (
      <div className="p-8 text-center">
        <p className="text-xl text-ink/60 mb-4">اللعبة غير موجودة</p>
        <button
          onClick={() => navigate('/')}
          className="px-4 py-2 bg-honey text-white rounded-button font-bold"
        >
          العودة للرئيسية
        </button>
      </div>
    );
  }

  const handleComplete = (result: GameResult) => {
    if (activeProfileId) {
      updateProgress(activeProfileId, {
        gameId: game.id,
        bestScore: result.score,
        maxScore: result.maxScore,
        bestStars: result.stars,
        timesPlayed: 1,
        totalTimeSpentSeconds: result.durationSeconds,
        mistakes: result.mistakes,
        unlocked: true,
      });
      addStars(result.stars);
    }
  };

  const handleExit = () => {
    navigate(-1);
  };

  const GameComponent = game.Component;

  return (
    <GameComponent
      onComplete={handleComplete}
      onExit={handleExit}
      difficulty={game.difficulty}
      config={{}}
    />
  );
}
