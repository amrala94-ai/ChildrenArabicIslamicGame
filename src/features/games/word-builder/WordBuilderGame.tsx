import { useState, useCallback, useMemo, useContext } from 'react';
import type { GameProps } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { AudioButton } from '../shared/components/AudioButton';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { Button } from '@/components/ui';
import { pickRandom } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { READING_WORDS } from '@/content/words/reading';
import { useAudioStore } from '@/stores/audioStore';
import { useAutoSpeak } from '../shared/hooks/useAutoSpeak';
import { Eraser } from 'lucide-react';

function WordBuilderInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const { speakNow } = useAudioStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [built, setBuilt] = useState<string[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);

  const maxLength = difficulty === 'beginner' ? 3 : difficulty === 'intermediate' ? 4 : 5;
  const totalRounds = 6;

  const gameWords = useMemo(
    () => pickRandom(READING_WORDS.filter((w) => w.length <= maxLength && w.length >= 2), totalRounds + 2),
    [maxLength]
  );
  const currentWord = gameWords[currentIndex % gameWords.length];

  // Auto-speak instructions and word for pre-readers
  useAutoSpeak('كون الكلمة من الحروف', currentIndex);
  useMemo(() => {
    if (ctx.state === 'playing') {
      setTimeout(() => speakNow(currentWord.arabic, { rate: 0.55 }), 1200);
    }
  }, [currentIndex]);

  // Scrambled letter pool
  const letterPool = useMemo(() => {
    return [...currentWord.letters].sort(() => Math.random() - 0.5);
  }, [currentWord]);

  useMemo(() => { if (ctx.state === 'idle') ctx.start(); }, [ctx]);

  const handleLetterTap = useCallback(
    (letter: string, _index: number) => {
      if (showFeedback) return;
      setBuilt((prev) => [...prev, letter]);
    },
    [showFeedback]
  );

  const handleUndo = useCallback(() => {
    setBuilt((prev) => prev.slice(0, -1));
  }, []);

  const handleCheck = useCallback(() => {
    const builtWord = built.join('');
    // Compare against letters (no diacritics) since that's what the child builds from
    const correct = builtWord === currentWord.letters.join('');
    setFeedbackCorrect(correct);
    setShowFeedback(true);

    if (correct) {
      setCorrectCount((c) => c + 1);
      ctx.addScore(10);
      speakNow(currentWord.arabic, { rate: 0.6 });
    } else {
      ctx.addMistake(currentWord.id);
      setMistakeItems((m) => [...m, currentWord.id]);
    }
  }, [built, currentWord, ctx, speakNow]);

  const handleFeedbackDone = useCallback(() => {
    setShowFeedback(false);
    setBuilt([]);
    if (currentIndex + 1 >= totalRounds) {
      const finalCorrect = correctCount + (feedbackCorrect ? 1 : 0);
      const result = createGameResult({
        score: finalCorrect * 10, maxScore: totalRounds * 10,
        accuracy: finalCorrect / totalRounds,
        durationSeconds: ctx.elapsedSeconds, mistakes: mistakeItems,
      });
      ctx.complete(result); onComplete(result);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, correctCount, feedbackCorrect, totalRounds, ctx, onComplete, mistakeItems]);

  const isComplete = built.length === currentWord.letters.length;

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {showFeedback && <FeedbackOverlay correct={feedbackCorrect} onComplete={handleFeedbackDone} />}
      <p className="text-lg font-semibold text-ink/60">{currentIndex + 1} / {totalRounds}</p>

      <div className="bg-white rounded-card p-6 shadow-sm border-2 border-cloud text-center max-w-md w-full">
        <div className="flex items-center justify-center gap-3 mb-4">
          <span className="text-5xl">{currentWord.emoji}</span>
          <AudioButton text={currentWord.arabic} size="sm" onSpeak={() => speakNow(currentWord.arabic, { rate: 0.6 })} />
        </div>
        <p className="text-sm text-ink/40 mb-4">كون الكلمة من الحروف</p>

        {/* Built word slots */}
        <div className="flex justify-center gap-2 mb-4" dir="rtl">
          {currentWord.letters.map((_, i) => (
            <div
              key={i}
              className={`w-12 h-14 rounded-xl border-2 flex items-center justify-center text-2xl font-extrabold transition-all ${
                built[i]
                  ? 'bg-white border-honey shadow-sm'
                  : 'bg-cloud border-dashed border-cloud'
              }`}
            >
              {built[i] ?? ''}
            </div>
          ))}
        </div>

        {/* Letter pool */}
        <div className="flex justify-center gap-2 flex-wrap mb-4">
          {letterPool.map((letter, i) => {
            const usedCount = built.filter((l) => l === letter).length;
            const availableCount = letterPool.filter((l) => l === letter).length;
            const isUsed = usedCount >= availableCount;

            return (
              <button
                key={`${letter}-${i}`}
                onClick={() => !isUsed && handleLetterTap(letter, i)}
                disabled={isUsed || showFeedback}
                className={`w-12 h-14 rounded-xl border-2 text-2xl font-extrabold transition-all ${
                  isUsed
                    ? 'bg-cloud/50 border-cloud text-ink/20 cursor-not-allowed'
                    : 'bg-white border-honey text-ink hover:bg-honey/10 active:scale-95 cursor-pointer'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-3">
          <Button variant="secondary" size="sm" onClick={handleUndo} disabled={built.length === 0 || showFeedback}>
            <Eraser className="w-4 h-4" /> مسح
          </Button>
          <Button variant="primary" size="sm" onClick={handleCheck} disabled={!isComplete || showFeedback}>
            ✓ تحقق
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function WordBuilderGame(props: GameProps) {
  return (
    <GameShell title="كون الكلمة" onExit={props.onExit}>
      {() => <WordBuilderInner {...props} />}
    </GameShell>
  );
}
