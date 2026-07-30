import { useEffect, useRef } from 'react';
import { useAudioStore } from '@/stores/audioStore';

/**
 * Automatically speaks instruction text when triggered, so young children
 * who can't read yet can hear what to do. Only fires when `trigger` changes.
 */
export function useAutoSpeak(text: string | null, trigger: unknown, rate = 0.55): void {
  const { speakNow } = useAudioStore();
  const hasSpoken = useRef(false);

  useEffect(() => {
    hasSpoken.current = false;
  }, [trigger]);

  useEffect(() => {
    if (!text || hasSpoken.current) return;
    hasSpoken.current = true;
    // Small delay so the round UI renders first
    const timer = setTimeout(() => {
      speakNow(text, { rate });
    }, 400);
    return () => clearTimeout(timer);
  }, [text, trigger, rate, speakNow]);
}
