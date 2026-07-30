import { useState, useCallback, useMemo, useContext } from 'react';
import type { GameProps } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { ArabicLetter } from '../shared/components/ArabicLetter';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { createGameResult } from '../shared/utils/scoring';
import { ARABIC_LETTERS, getLettersByShapeGroup } from '@/content/arabic/letters';
import { Card } from '@/components/ui';

// Shape groups in Arabic: connected letters that share the same base shape
const SHAPE_GROUP_LABELS: Record<number, { title: string; color: string }> = {
  1: { title: 'ا', color: 'var(--color-coral)' },
  2: { title: 'ب ت ث', color: 'var(--color-sky)' },
  3: { title: 'ج ح خ', color: 'var(--color-grass)' },
  4: { title: 'د ذ', color: 'var(--color-sun)' },
  6: { title: 'س ش', color: 'var(--color-berry)' },
  7: { title: 'ص ض', color: 'var(--color-ocean)' },
  9: { title: 'ع غ', color: 'var(--color-peach)' },
  10: { title: 'ف ق', color: 'var(--color-mint)' },
};

function LetterSortingInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);

  // Pick shape groups that have multiple members
  const usableGroups = useMemo(() =>
    Object.keys(SHAPE_GROUP_LABELS).map(Number).filter((g) => getLettersByShapeGroup(g).length >= 2),
  []);

  const totalRounds = 8;
  const groupCount = difficulty === 'beginner' ? 3 : difficulty === 'intermediate' ? 5 : 8;

  const gameGroups = useMemo(() => {
    const shuffled = [...usableGroups].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(groupCount, shuffled.length));
  }, [groupCount, usableGroups]);

  const currentGroup = gameGroups[currentIndex % gameGroups.length];
  const groupLetters = useMemo(() => getLettersByShapeGroup(currentGroup), [currentGroup]);
  const groupMeta = SHAPE_GROUP_LABELS[currentGroup];

  // Pick letters not in this group as distractors
  const otherLetters = useMemo(() =>
    ARABIC_LETTERS.filter((l) => l.shapeGroup !== currentGroup),
  []);

  const letterPool = useMemo(() => {
    // Mix group letters with distractor letters
    const distractors = [...otherLetters].sort(() => Math.random() - 0.5).slice(0, 6 - groupLetters.length);
    return [...groupLetters, ...distractors].sort(() => Math.random() - 0.5);
  }, [groupLetters, otherLetters]);

  useMemo(() => { if (ctx.state === 'idle') ctx.start(); }, [ctx]);

  const handleSelect = useCallback(
    (letterId: string) => {
      if (showFeedback) return;
      const letter = ARABIC_LETTERS.find((l) => l.id === letterId);
      const correct = letter?.shapeGroup === currentGroup;
      setFeedbackCorrect(correct);
      setShowFeedback(true);

      if (correct) {
        setCorrectCount((c) => c + 1);
        ctx.addScore(10);
      } else {
        ctx.addMistake(letterId);
        setMistakeItems((m) => [...m, letterId]);
      }
    },
    [showFeedback, currentGroup, ctx]
  );

  const handleFeedbackDone = useCallback(() => {
    setShowFeedback(false);
    if (currentIndex + 1 >= totalRounds) {
      const result = createGameResult({
        score: correctCount * 10, maxScore: totalRounds * 10,
        accuracy: correctCount / totalRounds,
        durationSeconds: ctx.elapsedSeconds, mistakes: mistakeItems,
      });
      ctx.complete(result); onComplete(result);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, correctCount, totalRounds, ctx, onComplete, mistakeItems]);

  return (
    <div className="flex flex-col items-center gap-4 py-4 max-w-lg mx-auto w-full">
      {showFeedback && <FeedbackOverlay correct={feedbackCorrect} onComplete={handleFeedbackDone} />}
      <p className="text-lg font-semibold text-ink/60">{currentIndex + 1} / {totalRounds}</p>

      <Card className="text-center w-full" color={groupMeta.color + '20'}>
        <p className="text-sm text-ink/40 mb-2">اختر الحروف التي تشبه:</p>
        <p className="text-2xl font-extrabold" style={{ color: groupMeta.color }}>
          {groupMeta.title}
        </p>
      </Card>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 w-full">
        {letterPool.map((letter) => (
          <button
            key={letter.id}
            onClick={() => handleSelect(letter.id)}
            className="bg-white border-2 border-cloud rounded-game p-3 flex items-center justify-center hover:border-honey transition-all active:scale-95 min-h-touch cursor-pointer"
          >
            <ArabicLetter letter={letter.isolated} size="lg" />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function LetterSortingGame(props: GameProps) {
  return (
    <GameShell title="صنف الحروف" onExit={props.onExit}>
      {() => <LetterSortingInner {...props} />}
    </GameShell>
  );
}
