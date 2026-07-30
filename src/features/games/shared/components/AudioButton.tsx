import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { useAudioStore } from '@/stores/audioStore';

interface AudioButtonProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'icon' | 'text';
  label?: string;
  onSpeak?: () => Promise<void>;
}

export function AudioButton({ text, size = 'md', variant = 'icon', label, onSpeak }: AudioButtonProps) {
  const { speakNow, enabled } = useAudioStore();
  const [playing, setPlaying] = useState(false);

  const sizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-14 h-14',
    lg: 'w-20 h-20',
  };

  const iconSizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' };

  const handleClick = async () => {
    if (playing) return;
    setPlaying(true);
    if (onSpeak) {
      await onSpeak();
    } else {
      await speakNow(text, { rate: 0.65 });
    }
    setPlaying(false);
  };

  if (!enabled) return null;

  if (variant === 'text') {
    return (
      <button
        onClick={handleClick}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cloud hover:bg-sky/20 transition-colors font-semibold text-sm min-h-[44px]"
      >
        {playing ? <Volume2 className="w-4 h-4 animate-pulse text-sky" /> : <Volume2 className="w-4 h-4 text-sky" />}
        {label ?? 'استمع'}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className={`
        inline-flex items-center justify-center rounded-full
        ${playing ? 'bg-sky/20' : 'bg-cloud hover:bg-sky/10'}
        transition-all active:scale-90
        ${sizeClasses[size]}
      `}
      aria-label={`استمع: ${text}`}
    >
      {playing ? (
        <Volume2 className={`${iconSizes[size]} text-sky animate-pulse`} />
      ) : (
        <Volume2 className={`${iconSizes[size]} text-sky`} />
      )}
    </button>
  );
}
