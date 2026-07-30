import { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Star, RotateCcw, ArrowRight } from 'lucide-react';
import type { GameResult } from '@/features/games/types';

interface GameCompleteModalProps {
  result: GameResult;
  onReplay: () => void;
  onExit: () => void;
}

export function GameCompleteModal({ result, onReplay, onExit }: GameCompleteModalProps) {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;

    if (result.stars >= 2) {
      // Fire confetti for 2+ stars
      const duration = 2000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.7 },
          colors: ['#FFC107', '#FF8A80', '#81D4FA', '#81C784'],
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.7 },
          colors: ['#FFC107', '#FF8A80', '#81D4FA', '#CE93D8'],
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    }
  }, [result.stars]);

  const accuracyPercent = Math.round(result.accuracy * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-sm">
      <div className="bg-white rounded-card p-8 mx-4 max-w-sm w-full shadow-xl text-center animate-bounce-correct">
        {/* Stars */}
        <div className="flex justify-center gap-2 mb-4">
          {[1, 2, 3].map((star) => (
            <Star
              key={star}
              className={`w-12 h-12 transition-all ${
                star <= result.stars
                  ? 'fill-star text-star animate-star-pop'
                  : 'text-cloud'
              }`}
              style={{ animationDelay: `${star * 0.2}s` }}
            />
          ))}
        </div>

        <h2 className="text-2xl font-extrabold text-ink mb-2">
          {result.stars === 3 ? 'ممتاز!' : result.stars === 2 ? 'أحسنت!' : 'جيد!'}
        </h2>

        <div className="space-y-2 mb-6 text-sm text-ink/60">
          <p>
            النتيجة: <span className="font-bold text-ink">{result.score}</span> / {result.maxScore}
          </p>
          <p>
            الدقة: <span className="font-bold text-ink">{accuracyPercent}%</span>
          </p>
          <p>
            الوقت:{' '}
            <span className="font-bold text-ink">
              {Math.floor(result.durationSeconds / 60)}:{String(result.durationSeconds % 60).padStart(2, '0')}
            </span>
          </p>
        </div>

        <div className="flex gap-3 justify-center">
          <button
            onClick={onReplay}
            className="flex items-center gap-2 px-5 py-3 bg-honey text-white rounded-button font-bold text-sm hover:brightness-110 transition-all min-h-touch"
          >
            <RotateCcw className="w-5 h-5" />
            مرة أخرى
          </button>
          <button
            onClick={onExit}
            className="flex items-center gap-2 px-5 py-3 bg-grass text-white rounded-button font-bold text-sm hover:brightness-110 transition-all min-h-touch"
          >
            القادم
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
