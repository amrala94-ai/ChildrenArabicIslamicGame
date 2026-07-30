import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';

interface FeedbackOverlayProps {
  correct: boolean;
  onComplete: () => void;
  duration?: number;
}

export function FeedbackOverlay({ correct, onComplete, duration = 800 }: FeedbackOverlayProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onComplete();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none">
      <div
        className={`
          rounded-full p-6 animate-star-pop
          ${correct ? 'bg-grass/30' : 'bg-coral/30'}
        `}
      >
        {correct ? (
          <Check className="w-20 h-20 text-grass stroke-[3]" />
        ) : (
          <X className="w-20 h-20 text-coral stroke-[3]" />
        )}
      </div>
    </div>
  );
}
