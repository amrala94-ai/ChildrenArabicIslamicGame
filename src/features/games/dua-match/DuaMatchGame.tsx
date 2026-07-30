import { useState, useCallback, useMemo, useContext } from 'react';
import type { GameProps } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { shuffle, pickRandom } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { DAILY_DUAS } from '@/content/islamic';
import { useAudioStore } from '@/stores/audioStore';

interface MatchItem {
  id: string;
  pairId: number;
  type: 'dua' | 'situation';
  content: string;
  subContent?: string;
  matched: boolean;
}

function DuaMatchInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const { speakNow } = useAudioStore();
  const [items, setItems] = useState<MatchItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);

  const pairCount = difficulty === 'beginner' ? 4 : difficulty === 'intermediate' ? 6 : 8;

  useMemo(() => {
    const duas = pickRandom(DAILY_DUAS, pairCount);
    const matchItems: MatchItem[] = [];
    duas.forEach((d, i) => {
      matchItems.push({
        id: `dua-${d.id}`, pairId: i, type: 'dua',
        content: d.arabic, subContent: d.title, matched: false,
      });
      matchItems.push({
        id: `sit-${d.id}`, pairId: i, type: 'situation',
        content: d.situation, matched: false,
      });
    });
    setItems(shuffle(matchItems));
  }, [pairCount]);

  useMemo(() => { if (ctx.state === 'idle') ctx.start(); }, [ctx]);

  const handleSelect = useCallback(
    (item: MatchItem) => {
      if (item.matched || showFeedback) return;
      if (!selectedId) { setSelectedId(item.id); return; }
      if (selectedId === item.id) { setSelectedId(null); return; }

      setAttempts((a) => a + 1);
      const first = items.find((i) => i.id === selectedId)!;
      const isMatch = first.pairId === item.pairId && first.type !== item.type;
      setFeedbackCorrect(isMatch);
      setShowFeedback(true);

      if (isMatch) {
        ctx.addScore(15);
        setItems((prev) => prev.map((i) =>
          i.id === first.id || i.id === item.id ? { ...i, matched: true } : i
        ));
        const newMatched = matchedPairs + 1;
        setMatchedPairs(newMatched);
        // Speak the du'a
        const dua = DAILY_DUAS.find((d) => `dua-${d.id}` === first.id || `dua-${d.id}` === item.id);
        if (dua) speakNow(dua.arabic, { rate: 0.55 });

        setTimeout(() => {
          setShowFeedback(false); setSelectedId(null);
          if (newMatched >= pairCount) {
            const accuracy = pairCount / Math.max(attempts + 1, 1);
            const result = createGameResult({
              score: newMatched * 15, maxScore: pairCount * 15,
              accuracy: Math.min(accuracy, 1),
              durationSeconds: ctx.elapsedSeconds, mistakes: mistakeItems,
            });
            ctx.complete(result); onComplete(result);
          }
        }, 600);
      } else {
        ctx.addMistake(first.content);
        setMistakeItems((m) => [...m, first.content]);
        setTimeout(() => { setShowFeedback(false); setSelectedId(null); }, 700);
      }
    },
    [selectedId, items, matchedPairs, attempts, pairCount, ctx, onComplete, mistakeItems, speakNow, showFeedback]
  );

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      {showFeedback && <FeedbackOverlay correct={feedbackCorrect} onComplete={() => {}} duration={400} />}
      <p className="text-lg font-semibold text-ink/60">
        طابق الدعاء مع المناسبة: {matchedPairs} / {pairCount}
      </p>
      <p className="text-xs text-ink/40">اختر دعاءً ثم اختر مناسبته</p>
      <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => handleSelect(item)}
            disabled={item.matched}
            className={`
              p-3 rounded-xl border-2 transition-all min-h-[72px]
              flex flex-col items-center justify-center text-center
              ${item.matched
                ? 'bg-grass/20 border-grass opacity-60'
                : item.id === selectedId
                  ? 'bg-honey/20 border-honey ring-2 ring-honey'
                  : 'bg-white border-cloud hover:border-honey cursor-pointer'
              }
            `}
          >
            {item.type === 'dua' ? (
              <>
                <span className="text-base font-bold leading-relaxed">{item.content.slice(0, 30)}{item.content.length > 30 ? '...' : ''}</span>
                <span className="text-xs text-ink/40 mt-1">{item.subContent}</span>
              </>
            ) : (
              <span className="text-sm font-semibold text-ink/60">{item.content}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function DuaMatchGame(props: GameProps) {
  return (
    <GameShell title="طابق الدعاء" onExit={props.onExit}>
      {() => <DuaMatchInner {...props} />}
    </GameShell>
  );
}
