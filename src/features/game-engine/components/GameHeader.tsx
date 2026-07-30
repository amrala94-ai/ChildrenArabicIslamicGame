import { useNavigate } from 'react-router-dom';
import { ArrowRight, Star, Clock } from 'lucide-react';

interface GameHeaderProps {
  title: string;
  score: number;
  elapsedSeconds: number;
  progress?: number; // 0-1
  onExit?: () => void;
}

export function GameHeader({ title, score, elapsedSeconds, progress, onExit }: GameHeaderProps) {
  const navigate = useNavigate();

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <header className="flex items-center justify-between px-4 py-3 bg-white/80 backdrop-blur-sm border-b border-cloud">
      <button
        onClick={() => (onExit ? onExit() : navigate(-1))}
        className="flex items-center gap-1 p-2 rounded-xl hover:bg-cloud transition-colors min-w-[44px] min-h-[44px]"
        aria-label="رجوع"
      >
        <ArrowRight className="w-6 h-6 text-ink" />
      </button>

      <h1 className="text-xl font-bold text-ink truncate mx-2">{title}</h1>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 text-sm font-semibold text-ink/70">
          <Clock className="w-4 h-4" />
          <span>{formatTime(elapsedSeconds)}</span>
        </div>
        <div className="flex items-center gap-1 text-sm font-bold text-star min-w-[60px] justify-end">
          <Star className="w-5 h-5 fill-star text-star" />
          <span>{score}</span>
        </div>
      </div>

      {progress !== undefined && (
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-cloud">
          <div
            className="h-full bg-grass rounded-r-full transition-all duration-300"
            style={{ width: `${Math.min(progress * 100, 100)}%` }}
          />
        </div>
      )}
    </header>
  );
}
