import { useState, useCallback, useMemo, useContext } from 'react';
import type { GameProps } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { ArabicLetter } from '../shared/components/ArabicLetter';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { pickRandom } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { ARABIC_LETTERS } from '@/content/arabic/letters';
import { useAudioStore } from '@/stores/audioStore';

interface MemoryCard {
  id: string;
  pairId: number;
  letter: string;
  flipped: boolean;
  matched: boolean;
}

function LetterMemoryInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const { speakLetter } = useAudioStore();
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  const pairCount = difficulty === 'beginner' ? 4 : difficulty === 'intermediate' ? 6 : 8;

  // Initialize cards
  useMemo(() => {
    const letters = pickRandom(ARABIC_LETTERS, pairCount);
    const cardPairs: MemoryCard[] = [];
    letters.forEach((l, i) => {
      cardPairs.push({ id: `${l.id}-1`, pairId: i, letter: l.isolated, flipped: false, matched: false });
      cardPairs.push({ id: `${l.id}-2`, pairId: i, letter: l.isolated, flipped: false, matched: false });
    });
    setCards(cardPairs.sort(() => Math.random() - 0.5));
  }, [pairCount]);

  // Auto-start
  useMemo(() => { if (ctx.state === 'idle') ctx.start(); }, [ctx]);

  const handleCardClick = useCallback(
    (cardId: string) => {
      const card = cards.find((c) => c.id === cardId);
      if (!card || card.flipped || card.matched || flippedIds.length >= 2) return;

      const newFlipped = [...flippedIds, cardId];
      setFlippedIds(newFlipped);
      setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, flipped: true } : c)));

      // Find the letter to speak
      const letter = ARABIC_LETTERS.find((l) => l.isolated === card.letter);
      if (letter) speakLetter(letter);

      if (newFlipped.length === 2) {
        setAttempts((a) => a + 1);
        const [first, second] = newFlipped;
        const card1 = cards.find((c) => c.id === first)!;
        const card2 = cards.find((c) => c.id === second)!;

        if (card1.pairId === card2.pairId) {
          // Match!
          setFeedbackCorrect(true);
          setShowFeedback(true);
          setCards((prev) =>
            prev.map((c) =>
              c.id === first || c.id === second ? { ...c, matched: true } : c
            )
          );
          const newMatched = matchedPairs + 1;
          setMatchedPairs(newMatched);
          ctx.addScore(15);

          setTimeout(() => {
            setShowFeedback(false);
            setFlippedIds([]);
            if (newMatched >= pairCount) {
              const accuracy = pairCount / Math.max(attempts + 1, 1);
              ctx.complete(createGameResult({
                score: newMatched * 15, maxScore: pairCount * 15,
                accuracy: Math.min(accuracy, 1),
                durationSeconds: ctx.elapsedSeconds, mistakes: mistakeItems,
              }));
              onComplete(createGameResult({
                score: newMatched * 15, maxScore: pairCount * 15,
                accuracy: Math.min(accuracy, 1),
                durationSeconds: ctx.elapsedSeconds, mistakes: mistakeItems,
              }));
            }
          }, 600);
        } else {
          // No match
          setFeedbackCorrect(false);
          setShowFeedback(true);
          ctx.addMistake(card1.letter);
          setMistakeItems((m) => [...m, card1.letter]);

          setTimeout(() => {
            setCards((prev) =>
              prev.map((c) =>
                c.id === first || c.id === second ? { ...c, flipped: false } : c
              )
            );
            setFlippedIds([]);
            setShowFeedback(false);
          }, 800);
        }
      }
    },
    [cards, flippedIds, matchedPairs, attempts, pairCount, ctx, onComplete, mistakeItems, speakLetter]
  );

  const cols = pairCount <= 4 ? 'grid-cols-4' : 'grid-cols-4';

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      {showFeedback && <FeedbackOverlay correct={feedbackCorrect} onComplete={() => {}} duration={400} />}
      <p className="text-lg font-semibold text-ink/60">
        الأزواج: {matchedPairs} / {pairCount} | المحاولات: {attempts}
      </p>
      <div className={`grid ${cols} gap-2 max-w-md mx-auto`}>
        {cards.map((card) => (
          <button
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            className={`
              w-16 h-20 sm:w-20 sm:h-24 rounded-xl transition-all duration-300
              flex items-center justify-center font-extrabold text-2xl
              ${card.matched
                ? 'bg-grass/30 border-grass scale-95'
                : card.flipped
                  ? 'bg-white border-honey shadow-md'
                  : 'bg-honey border-honey/50 hover:bg-honey/80 cursor-pointer'
              }
              border-2
            `}
          >
            {(card.flipped || card.matched) ? (
              <ArabicLetter letter={card.letter} size="md" />
            ) : (
              <span className="text-2xl">؟</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function LetterMemoryGame(props: GameProps) {
  return (
    <GameShell title="ذاكرة الحروف" onExit={props.onExit}>
      {() => <LetterMemoryInner {...props} />}
    </GameShell>
  );
}
