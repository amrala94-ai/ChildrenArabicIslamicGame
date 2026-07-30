import { useState, useCallback, useMemo, useContext } from 'react';
import type { GameProps } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { Button } from '@/components/ui';
import { shuffle, pickRandom } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { getNumbersUpTo } from '@/content/arabic/numbers';
import { useAudioStore } from '@/stores/audioStore';
import { Check, ArrowLeftRight } from 'lucide-react';

function NumberOrderingInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const { speakNumber } = useAudioStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [items, setItems] = useState<Array<{ value: number; numeral: string; word: string }>>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [complete, setComplete] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);

  const maxNumber = difficulty === 'beginner' ? 5 : difficulty === 'intermediate' ? 8 : 12;
  const totalRounds = 5;
  const itemCount = difficulty === 'beginner' ? 4 : difficulty === 'intermediate' ? 5 : 6;

  const allNumbers = useMemo(() => getNumbersUpTo(maxNumber).filter((n) => n.value >= 1), [maxNumber]);

  const setupRound = useCallback(() => {
    const picks = pickRandom(allNumbers, itemCount);
    setItems(shuffle(picks));
    setSelected([]);
    setComplete(false);
    setIsCorrect(false);
    setShowFeedback(false);
  }, [allNumbers, itemCount]);

  useMemo(() => {
    if (ctx.state === 'idle') {
      ctx.start();
      setupRound();
    }
  }, [ctx]);

  const handleSelect = useCallback(
    (value: number) => {
      if (complete || selected.includes(value)) return;
      const newSelected = [...selected, value];
      setSelected(newSelected);

      // Speak the number
      const num = allNumbers.find((n) => n.value === value);
      if (num) speakNumber(num);

      if (newSelected.length === items.length) {
        // Check if in ascending order
        const sorted = [...newSelected].sort((a, b) => a - b);
        const correct = newSelected.every((v, i) => v === sorted[i]);
        setIsCorrect(correct);
        setShowFeedback(true);
        setComplete(true);

        if (correct) {
          setCorrectCount((c) => c + 1);
          ctx.addScore(10);
        } else {
          ctx.addMistake('ordering');
          setMistakeItems((m) => [...m, 'ordering']);
        }
      }
    },
    [complete, selected, items, allNumbers, ctx, speakNumber]
  );

  const handleNext = useCallback(() => {
    if (currentIndex + 1 >= totalRounds) {
      const result = createGameResult({
        score: correctCount * 10, maxScore: totalRounds * 10,
        accuracy: correctCount / totalRounds,
        durationSeconds: ctx.elapsedSeconds, mistakes: mistakeItems,
      });
      ctx.complete(result); onComplete(result);
    } else {
      setCurrentIndex((i) => i + 1);
      setupRound();
    }
  }, [currentIndex, correctCount, isCorrect, totalRounds, ctx, onComplete, mistakeItems, setupRound]);

  // Expected sorted order
  const sortedItems = useMemo(() => [...items].sort((a, b) => a.value - b.value), [items]);

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      {showFeedback && <FeedbackOverlay correct={isCorrect} onComplete={() => {}} duration={1000} />}
      <p className="text-lg font-semibold text-ink/60">{currentIndex + 1} / {totalRounds}</p>

      <p className="text-sm text-ink/40 mb-2">اضغط على الأرقام بالترتيب من الأصغر إلى الأكبر</p>

      <div className="flex flex-wrap gap-2 justify-center">
        {items.map((item) => {
          const isPicked = selected.includes(item.value);
          const position = selected.indexOf(item.value);
          const isCorrectPos = complete && isCorrect;

          return (
            <button
              key={item.value}
              onClick={() => handleSelect(item.value)}
              disabled={complete}
              className={`
                w-16 h-20 rounded-xl border-2 font-extrabold text-2xl transition-all
                flex flex-col items-center justify-center cursor-pointer
                ${isPicked
                  ? isCorrectPos
                    ? 'bg-grass/20 border-grass'
                    : 'bg-coral/20 border-coral'
                  : 'bg-white border-cloud hover:border-honey'
                }
                ${complete ? 'cursor-default' : 'active:scale-95'}
              `}
            >
              <span>{item.numeral}</span>
              {isPicked && (
                <span className="text-xs font-bold">{position + 1}</span>
              )}
            </button>
          );
        })}
      </div>

      {complete && (
        <div className="flex items-center gap-3 mt-2">
          {!isCorrect && (
            <div className="text-sm text-ink/50">
              الترتيب الصحيح: {sortedItems.map((n) => n.numeral).join(' ← ')}
            </div>
          )}
          <Button variant="primary" size="sm" onClick={handleNext}>
            التالي <Check className="w-4 h-4" />
          </Button>
        </div>
      )}

      <Button variant="ghost" size="sm" onClick={setupRound} disabled={complete}>
        <ArrowLeftRight className="w-4 h-4" /> خلط
      </Button>
    </div>
  );
}

export default function NumberOrderingGame(props: GameProps) {
  return (
    <GameShell title="رتب الأرقام" onExit={props.onExit}>
      {() => <NumberOrderingInner {...props} />}
    </GameShell>
  );
}
