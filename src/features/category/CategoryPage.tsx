import { useParams, useNavigate } from 'react-router-dom';
import { getGamesByCategory } from '@/features/games/registry';
import { useProfileStore } from '@/stores/profileStore';
import { useProgressStore } from '@/stores/progressStore';
import { StarRating } from '@/features/game-engine/components/StarRating';
import { Card } from '@/components/ui';
import { ArrowRight, Lock } from 'lucide-react';
import { CATEGORY_META, DIFFICULTY_LABELS } from '@/lib/constants';
export default function CategoryPage() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const activeProfileId = useProfileStore((s) => s.activeProfileId);
  const getProgress = useProgressStore((s) => s.getProgress);

  if (!categoryId || !(categoryId in CATEGORY_META)) {
    return <div className="p-8 text-center text-ink/60">الفئة غير موجودة</div>;
  }

  const meta = CATEGORY_META[categoryId as keyof typeof CATEGORY_META];
  const games = getGamesByCategory(categoryId);
  const childProgress = activeProfileId ? getProgress(activeProfileId) : [];

  const emoji =
    categoryId === 'letters' ? '📚' :
    categoryId === 'numbers' ? '🔢' :
    categoryId === 'words-saying' ? '🎤' :
    categoryId === 'words-hearing' ? '👂' :
    categoryId === 'reading' ? '📖' : '🕌';

  return (
    <div className="min-h-screen p-6">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-ink/50 hover:text-ink mb-4 transition-colors min-h-[44px]"
      >
        <ArrowRight className="w-5 h-5" />
        العودة
      </button>

      <div className="text-center mb-6">
        <span className="text-5xl">{emoji}</span>
        <h1 className="text-3xl font-extrabold text-ink mt-2">{meta.title}</h1>
      </div>

      {games.length === 0 ? (
        <p className="text-center text-ink/40">لا توجد ألعاب حالياً — المزيد قريباً!</p>
      ) : (
        <div className="grid gap-4 max-w-lg mx-auto">
          {games.map((game) => {
            const progress = childProgress.find((p) => p.gameId === game.id);
            const completedGameIds = childProgress.filter((p: { bestStars: number }) => p.bestStars >= 1).map((p: { gameId: string }) => p.gameId);
            const isUnlocked =
              !game.prerequisites || game.prerequisites.length === 0 ||
              game.prerequisites.every((prereq: string) => completedGameIds.includes(prereq));

            return (
              <Card
                key={game.id}
                hoverable={isUnlocked}
                className={!isUnlocked ? 'opacity-50' : ''}
                onClick={() => isUnlocked && navigate(`/play/${game.id}`)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-cloud rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                    {isUnlocked ? '🎮' : <Lock className="w-6 h-6 text-ink/30" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-ink text-base">{game.title}</h3>
                    <p className="text-xs text-ink/40 truncate">{game.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs bg-cloud px-2 py-0.5 rounded-full text-ink/50">
                        {DIFFICULTY_LABELS[game.difficulty]}
                      </span>
                      {progress && (
                        <StarRating stars={progress.bestStars} size="sm" />
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
