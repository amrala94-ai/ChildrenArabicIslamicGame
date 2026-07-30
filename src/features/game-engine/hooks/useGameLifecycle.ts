import { useState, useCallback, useRef } from 'react';
import type { GameLifecycleState, GameResult } from '@/features/games/types';

export function useGameLifecycle() {
  const [state, setState] = useState<GameLifecycleState>('idle');
  const [score, setScore] = useState(0);
  const [maxScore, setMaxScore] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  const startTimer = useCallback(() => {
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    setState('playing');
    setScore(0);
    setMaxScore(0);
    setMistakes([]);
    setElapsedSeconds(0);
    startTimer();
  }, [startTimer]);

  const pause = useCallback(() => {
    setState('paused');
    stopTimer();
  }, [stopTimer]);

  const resume = useCallback(() => {
    setState('playing');
    startTimer();
  }, [startTimer]);

  const addScore = useCallback((points: number) => {
    setScore((s) => s + points);
  }, []);

  const addMistake = useCallback((item: string) => {
    setMistakes((m) => [...m, item]);
  }, []);

  const complete = useCallback(
    (result: GameResult) => {
      setState('completed');
      stopTimer();
      setMaxScore(result.maxScore);
    },
    [stopTimer]
  );

  const replay = useCallback(() => {
    setState('idle');
    setScore(0);
    setMaxScore(0);
    setMistakes([]);
    setElapsedSeconds(0);
  }, []);

  return {
    state,
    score,
    maxScore,
    elapsedSeconds,
    mistakes,
    start,
    pause,
    resume,
    complete,
    replay,
    addScore,
    addMistake,
  };
}
