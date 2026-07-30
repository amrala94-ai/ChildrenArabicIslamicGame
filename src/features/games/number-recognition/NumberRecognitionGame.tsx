import { useState, useCallback, useMemo, useContext } from 'react';
import type { GameProps, GameResult } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { AudioButton } from '../shared/components/AudioButton';
import { ChoiceGrid } from '../shared/components/ChoiceGrid';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { pickRandom, buildChoices } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { getNumbersUpTo } from '@/content/arabic/numbers';
import { useAutoSpeak } from '../shared/hooks/useAutoSpeak';

function NumberRecognitionInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);

  const maxNumber = difficulty === 'beginner' ? 5 : difficulty === 'intermediate' ? 10 : 20;
  const totalRounds = 8;

  const gameNumbers = useMemo(() => getNumbersUpTo(maxNumber), [maxNumber]);

  const currentNumber = gameNumbers[currentIndex % gameNumbers.length];

  const choices = useMemo(() => {
    const other = gameNumbers.filter((n) => n.value !== currentNumber.value);
    const distractorCount = difficulty === 'beginner' ? 2 : 3;
    const distractors = pickRandom(other, distractorCount);
    return buildChoices(currentNumber, distractors, distractorCount + 1).map((n) => ({
      id: String(n.value),
      content: (
        <span className="text-2xl font-extrabold">{n.word}</span>
      ),
    }));
  }, [currentNumber, gameNumbers, difficulty]);

  const handleSelect = useCallback(
    (id: string) => {
      if (showFeedback) return;
      setSelectedId(id);
      setShowFeedback(true);

      const correct = Number(id) === currentNumber.value;
      setFeedbackCorrect(correct);

      if (correct) {
        setCorrectCount((c) => c + 1);
        ctx.addScore(10);
      } else {
        ctx.addMistake(String(currentNumber.value));
        setMistakeItems((m) => [...m, String(currentNumber.value)]);
      }
    },
    [showFeedback, currentNumber, ctx]
  );

  const handleFeedbackDone = useCallback(() => {
    setShowFeedback(false);
    setSelectedId(null);

    if (currentIndex + 1 >= totalRounds) {
      const finalCorrect = correctCount + (feedbackCorrect ? 1 : 0);
      const result: GameResult = createGameResult({
        score: finalCorrect * 10,
        maxScore: totalRounds * 10,
        accuracy: finalCorrect / totalRounds,
        durationSeconds: ctx.elapsedSeconds,
        mistakes: mistakeItems,
      });
      ctx.complete(result);
      onComplete(result);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, correctCount, feedbackCorrect, totalRounds, ctx, onComplete, mistakeItems]);

  useMemo(() => { if (ctx.state === 'idle') ctx.start(); }, [ctx]);
  useAutoSpeak('اختر الكلمة الصحيحة للرقم', currentIndex);

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {showFeedback && (
        <FeedbackOverlay correct={feedbackCorrect} onComplete={handleFeedbackDone} />
      )}

      <p className="text-lg font-semibold text-ink/60">
        {currentIndex + 1} / {totalRounds}
      </p>

      <div className="flex items-center gap-4">
        <div className="w-28 h-28 bg-white rounded-game border-2 border-cloud flex items-center justify-center shadow-sm">
          <span className="text-5xl font-extrabold text-ink">{currentNumber.numeral}</span>
        </div>
        <AudioButton text={currentNumber.word} size="md" />
      </div>

      <p className="text-sm text-ink/40">اختر الكلمة الصحيحة</p>

      <ChoiceGrid
        choices={choices}
        onSelect={handleSelect}
        selectedId={selectedId}
        correctId={showFeedback ? String(currentNumber.value) : null}
        showFeedback={showFeedback}
        columns={3}
      />
    </div>
  );
}

export default function NumberRecognitionGame(props: GameProps) {
  return (
    <GameShell title="تعرف على الأرقام" onExit={props.onExit}>
      {() => <NumberRecognitionInner {...props} />}
    </GameShell>
  );
}
