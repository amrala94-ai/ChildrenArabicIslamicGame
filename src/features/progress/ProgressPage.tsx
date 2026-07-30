import { useNavigate } from 'react-router-dom';
import { useProfileStore } from '@/stores/profileStore';
import { useProgressStore } from '@/stores/progressStore';
import { getAllGames } from '@/features/games/registry';
import { StarRating } from '@/features/game-engine/components/StarRating';
import { Card } from '@/components/ui';
import { ArrowRight, Trophy, Star, Gamepad2 } from 'lucide-react';
import { AVATAR_OPTIONS } from '@/services/profiles/types';

export default function ProgressPage() {
  const navigate = useNavigate();
  const { profiles, activeProfileId } = useProfileStore();
  const getProgress = useProgressStore((s) => s.getProgress);

  const activeProfile = profiles.find((p) => p.id === activeProfileId);
  const childProgress = activeProfileId ? getProgress(activeProfileId) : [];

  if (!activeProfile) {
    return (
      <div className="p-8 text-center">
        <p className="text-ink/40">لا يوجد ملف للطفل</p>
      </div>
    );
  }

  const allGames = getAllGames();
  const completedGames = childProgress.filter((p) => p.bestStars >= 1);
  const avatar = AVATAR_OPTIONS.find((a) => a.id === activeProfile.avatarId);

  return (
    <div className="min-h-screen p-6">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-ink/50 hover:text-ink mb-4 transition-colors min-h-[44px]"
      >
        <ArrowRight className="w-5 h-5" />
        العودة
      </button>

      {/* Profile Summary */}
      <div className="bg-white rounded-card p-6 shadow-sm mb-6 text-center">
        <div className="text-5xl mb-3">{avatar?.emoji ?? '⭐'}</div>
        <h1 className="text-2xl font-extrabold text-ink mb-1">{activeProfile.name}</h1>
        <div className="flex justify-center gap-6 mt-4">
          <div className="flex items-center gap-1 text-star">
            <Star className="w-5 h-5 fill-star" />
            <span className="font-bold">{activeProfile.totalStars} نجمة</span>
          </div>
          <div className="flex items-center gap-1 text-grass">
            <Gamepad2 className="w-5 h-5" />
            <span className="font-bold">{completedGames.length} لعبة</span>
          </div>
          <div className="flex items-center gap-1 text-sky">
            <Trophy className="w-5 h-5" />
            <span className="font-bold">{activeProfile.badges.length} شارة</span>
          </div>
        </div>
      </div>

      {/* Games Progress Grid */}
      {allGames.length > 0 && (
        <div className="space-y-2 max-w-lg mx-auto">
          <h2 className="text-lg font-bold text-ink mb-3">الألعاب</h2>
          {allGames.map((game) => {
            const progress = childProgress.find((p) => p.gameId === game.id);
            if (!progress) return null;
            return (
              <Card key={game.id} hoverable onClick={() => navigate(`/play/${game.id}`)}>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <h3 className="font-bold text-sm">{game.title}</h3>
                    <p className="text-xs text-ink/40">
                      لعبت {progress.timesPlayed} مرات
                    </p>
                  </div>
                  <StarRating stars={progress.bestStars} size="md" />
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {allGames.length === 0 && (
        <p className="text-center text-ink/40">العب بعض الألعاب أولاً!</p>
      )}
    </div>
  );
}
