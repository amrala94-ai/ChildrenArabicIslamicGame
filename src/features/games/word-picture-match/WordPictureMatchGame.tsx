import { useState, useCallback, useMemo, useContext } from 'react';
import type { GameProps } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { shuffle, pickRandom } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { getAllWords } from '@/content/words';
import { useAudioStore } from '@/stores/audioStore';

interface MatchItem {
  id: string;
  wordId: string;
  type: 'word' | 'picture';
  content: string;
  matched: boolean;
}

function WordPictureMatchInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const { speakWord } = useAudioStore();
  const [items, setItems] = useState<MatchItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);

  const pairCount = difficulty === 'beginner' ? 4 : difficulty === 'intermediate' ? 5 : 6;

  const emojiMap: Record<string, string> = {
    cat: '🐱', dog: '🐶', fish: '🐠', bird: '🐦', horse: '🐴', rabbit: '🐰',
    lion: '🦁', elephant: '🐘', duck: '🦆', cow: '🐄', monkey: '🐵', sheep: '🐑',
    camel: '🐪', turtle: '🐢', butterfly: '🦋',
    red: '🔴', blue: '🔵', green: '🟢', yellow: '🟡', orange: '🟠', purple: '🟣',
    pink: '🩷', brown: '🟤', white: '⚪', black: '⚫', grey: '🔘', gold: '🟨',
  };

  useMemo(() => {
    const allWords = getAllWords();
    const words = pickRandom(allWords, pairCount);
    const matchItems: MatchItem[] = [];
    words.forEach((w) => {
      matchItems.push({ id: `word-${w.id}`, wordId: w.id, type: 'word', content: w.arabic, matched: false });
      matchItems.push({ id: `pic-${w.id}`, wordId: w.id, type: 'picture', content: emojiMap[w.id] ?? '📝', matched: false });
    });
    setItems(shuffle(matchItems));
  }, [pairCount]);

  useMemo(() => { if (ctx.state === 'idle') ctx.start(); }, [ctx]);

  const handleSelect = useCallback(
    (item: MatchItem) => {
      if (item.matched || showFeedback) return;

      if (!selectedId) {
        setSelectedId(item.id);
        return;
      }

      if (selectedId === item.id) {
        setSelectedId(null);
        return;
      }

      setAttempts((a) => a + 1);
      const firstItem = items.find((i) => i.id === selectedId)!;

      // Match is correct if same wordId AND different types
      const isMatch = firstItem.wordId === item.wordId && firstItem.type !== item.type;
      setFeedbackCorrect(isMatch);
      setShowFeedback(true);

      if (isMatch) {
        ctx.addScore(15);
        setItems((prev) =>
          prev.map((i) =>
            i.id === firstItem.id || i.id === item.id ? { ...i, matched: true } : i
          )
        );
        const newMatched = matchedPairs + 1;
        setMatchedPairs(newMatched);

        // Speak the word
        const word = getAllWords().find((w) => w.id === item.wordId);
        if (word) speakWord(word);

        setTimeout(() => {
          setShowFeedback(false);
          setSelectedId(null);
          if (newMatched >= pairCount) {
            const accuracy = pairCount / Math.max(attempts + 1, 1);
            const result = createGameResult({
              score: newMatched * 15, maxScore: pairCount * 15,
              accuracy: Math.min(accuracy, 1),
              durationSeconds: ctx.elapsedSeconds, mistakes: mistakeItems,
            });
            ctx.complete(result); onComplete(result);
          }
        }, 500);
      } else {
        ctx.addMistake(firstItem.content);
        setMistakeItems((m) => [...m, firstItem.content]);
        setTimeout(() => {
          setShowFeedback(false);
          setSelectedId(null);
        }, 600);
      }
    },
    [selectedId, items, matchedPairs, attempts, pairCount, ctx, onComplete, mistakeItems, speakWord, showFeedback]
  );

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      {showFeedback && <FeedbackOverlay correct={feedbackCorrect} onComplete={() => {}} duration={400} />}
      <p className="text-lg font-semibold text-ink/60">
        الأزواج: {matchedPairs} / {pairCount} | المحاولات: {attempts}
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-lg mx-auto">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => handleSelect(item)}
            disabled={item.matched}
            className={`
              p-3 rounded-xl border-2 transition-all min-h-[72px]
              flex items-center justify-center
              ${item.matched
                ? 'bg-grass/20 border-grass opacity-60'
                : item.id === selectedId
                  ? 'bg-honey/20 border-honey ring-2 ring-honey'
                  : 'bg-white border-cloud hover:border-honey cursor-pointer'
              }
            `}
          >
            {item.type === 'word' ? (
              <span className="text-xl font-bold">{item.content}</span>
            ) : (
              <span className="text-4xl">{item.content}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function WordPictureMatchGame(props: GameProps) {
  return (
    <GameShell title="طابق الكلمة والصورة" onExit={props.onExit}>
      {() => <WordPictureMatchInner {...props} />}
    </GameShell>
  );
}
