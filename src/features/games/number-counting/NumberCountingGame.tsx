import { useState, useCallback, useMemo, useContext } from 'react';
import type { GameProps } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { ChoiceGrid } from '../shared/components/ChoiceGrid';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { pickRandom } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { getNumbersUpTo } from '@/content/arabic/numbers';
import { useAudioStore } from '@/stores/audioStore';

const DOT_EMOJIS = ['⚫', '🔴', '🔵', '🟢', '🟡', '🟣', '🟠', '🟤', '⚪', '🔶'];

function NumberCountingInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const { speakNumber } = useAudioStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);

  const maxNumber = difficulty === 'beginner' ? 5 : difficulty === 'intermediate' ? 10 : 15;
  const totalRounds = 8;

  const gameNumbers = useMemo(() => getNumbersUpTo(maxNumber).filter((n) => n.value >= 1), [maxNumber]);

  const currentNumber = gameNumbers[currentIndex % gameNumbers.length];

  const choices = useMemo(() => {
    const others = gameNumbers.filter((n) => n.value !== currentNumber.value);
    const count = difficulty === 'beginner' ? 3 : 4;
    const distractors = pickRandom(others, count - 1);
    const all = [currentNumber, ...distractors].sort(() => Math.random() - 0.5);
    return all.map((n) => ({
      id: String(n.value),
      content: <span className="text-2xl font-extrabold">{n.numeral}</span>,
    }));
  }, [currentNumber, gameNumbers, difficulty]);

  const dots = useMemo(() => {
    return Array.from({ length: currentNumber.value }, (_, i) => (
      <span key={i} className="text-xl">{DOT_EMOJIS[i % DOT_EMOJIS.length]}</span>
    ));
  }, [currentNumber]);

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
        speakNumber(currentNumber);
      } else {
        ctx.addMistake(String(currentNumber.value));
        setMistakeItems((m) => [...m, `${currentNumber.value}`]);
      }
    },
    [showFeedback, currentNumber, ctx, speakNumber]
  );

  const handleFeedbackDone = useCallback(() => {
    setShowFeedback(false); setSelectedId(null);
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

  useMemo(() => { if (ctx.state === 'idle') ctx.start(); }, [ctx]);

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {showFeedback && <FeedbackOverlay correct={feedbackCorrect} onComplete={handleFeedbackDone} />}
      <p className="text-lg font-semibold text-ink/60">{currentIndex + 1} / {totalRounds}</p>
      <div className="bg-white rounded-game border-2 border-cloud p-6 shadow-sm">
        <div className="flex flex-wrap gap-2 justify-center max-w-[200px]">
          {dots}
        </div>
      </div>
      <p className="text-sm text-ink/40">كم عدد النقاط؟</p>
      <ChoiceGrid
        choices={choices} onSelect={handleSelect}
        selectedId={selectedId}
        correctId={showFeedback ? String(currentNumber.value) : null}
        showFeedback={showFeedback} columns={4}
      />
    </div>
  );
}

export default function NumberCountingGame(props: GameProps) {
  return (
    <GameShell title="عد النقاط" onExit={props.onExit}>
      {() => <NumberCountingInner {...props} />}
    </GameShell>
  );
}
