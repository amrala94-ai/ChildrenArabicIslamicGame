import { useState, useCallback, useMemo, useContext, useEffect } from 'react';
import type { GameProps } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { ArabicLetter } from '../shared/components/ArabicLetter';
import { AudioButton } from '../shared/components/AudioButton';
import { ChoiceGrid } from '../shared/components/ChoiceGrid';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { pickRandom } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { ARABIC_LETTERS } from '@/content/arabic/letters';
import { useAudioStore } from '@/stores/audioStore';

function LetterSoundsInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const { speakLetter } = useAudioStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);

  const letterCount = difficulty === 'beginner' ? 6 : difficulty === 'intermediate' ? 10 : 15;
  const totalRounds = 8;

  const gameLetters = useMemo(() => pickRandom(ARABIC_LETTERS, letterCount), [letterCount]);
  const currentLetter = gameLetters[currentIndex % gameLetters.length];

  const choices = useMemo(() => {
    const other = gameLetters.filter((l) => l.id !== currentLetter.id);
    const distractorCount = difficulty === 'beginner' ? 2 : 3;
    const distractors = pickRandom(other, distractorCount);
    const all = [currentLetter, ...distractors].sort(() => Math.random() - 0.5);
    return all.map((l) => ({
      id: l.id,
      content: <ArabicLetter letter={l.isolated} size="game" />,
    }));
  }, [currentLetter, gameLetters, difficulty]);

  // Play the letter sound when round starts — use the diacritic sound
  useEffect(() => {
    if (ctx.state === 'playing' && !showFeedback) {
      // Say "what is this letter?" then play the sound
      speakLetter(currentLetter);
    }
  }, [currentIndex, ctx.state]);

  // Auto-start
  useMemo(() => {
    if (ctx.state === 'idle') {
      ctx.start();
      setTimeout(() => speakLetter(currentLetter), 600);
    }
  }, [ctx]);

  const handleSelect = useCallback(
    (id: string) => {
      if (showFeedback) return;
      setSelectedId(id);
      setShowFeedback(true);

      const correct = id === currentLetter.id;
      setFeedbackCorrect(correct);

      if (correct) {
        setCorrectCount((c) => c + 1);
        ctx.addScore(10);
      } else {
        ctx.addMistake(currentLetter.id);
        setMistakeItems((m) => [...m, currentLetter.id]);
      }
    },
    [showFeedback, currentLetter, ctx]
  );

  const handleFeedbackDone = useCallback(() => {
    setShowFeedback(false);
    setSelectedId(null);
    if (currentIndex + 1 >= totalRounds) {
      const finalCorrect = correctCount + (feedbackCorrect ? 1 : 0);
      ctx.complete(createGameResult({
        score: finalCorrect * 10, maxScore: totalRounds * 10,
        accuracy: finalCorrect / totalRounds,
        durationSeconds: ctx.elapsedSeconds, mistakes: mistakeItems,
      }));
      onComplete(createGameResult({
        score: finalCorrect * 10, maxScore: totalRounds * 10,
        accuracy: finalCorrect / totalRounds,
        durationSeconds: ctx.elapsedSeconds, mistakes: mistakeItems,
      }));
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, correctCount, feedbackCorrect, totalRounds, ctx, onComplete, mistakeItems]);

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {showFeedback && <FeedbackOverlay correct={feedbackCorrect} onComplete={handleFeedbackDone} />}
      <p className="text-lg font-semibold text-ink/60">{currentIndex + 1} / {totalRounds}</p>
      <div className="flex flex-col items-center gap-3">
        <p className="text-sm text-ink/40">استمع واختر الحرف الصحيح</p>
        <AudioButton text={currentLetter.isolated} size="lg" onSpeak={() => speakLetter(currentLetter)} />
        <p className="text-xs text-ink/30">اضغط للاستماع مرة أخرى</p>
      </div>
      <ChoiceGrid
        choices={choices} onSelect={handleSelect}
        selectedId={selectedId}
        correctId={showFeedback ? currentLetter.id : null}
        showFeedback={showFeedback}
        columns={difficulty === 'beginner' ? 2 : 3}
      />
    </div>
  );
}

export default function LetterSoundsGame(props: GameProps) {
  return (
    <GameShell title="أصوات الحروف" onExit={props.onExit}>
      {() => <LetterSoundsInner {...props} />}
    </GameShell>
  );
}
