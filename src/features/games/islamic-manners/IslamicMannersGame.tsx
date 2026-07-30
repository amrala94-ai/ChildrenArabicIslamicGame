import { useState, useCallback, useMemo, useContext } from 'react';
import type { GameProps } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { AudioButton } from '../shared/components/AudioButton';
import { ChoiceGrid } from '../shared/components/ChoiceGrid';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { pickRandom } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { MANNERS } from '@/content/islamic';
import { useAudioStore } from '@/stores/audioStore';
import { useAutoSpeak } from '../shared/hooks/useAutoSpeak';

function IslamicMannersInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const { speakNow } = useAudioStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);

  const totalRounds = 8;
  const itemCount = difficulty === 'beginner' ? 5 : difficulty === 'intermediate' ? 7 : 10;

  const gameItems = useMemo(() => pickRandom(MANNERS, itemCount), [itemCount]);
  const currentItem = gameItems[currentIndex % gameItems.length];

  const choices = useMemo(() => {
    const others = gameItems.filter((m) => m.id !== currentItem.id);
    const distractorCount = difficulty === 'beginner' ? 2 : 3;
    const distractors = pickRandom(others, distractorCount);
    const all = [currentItem, ...distractors].sort(() => Math.random() - 0.5);
    return all.map((m) => ({
      id: m.id,
      content: (
        <div className="text-center p-2">
          <p className="text-base font-bold">{m.phrase}</p>
          <p className="text-xs text-ink/40">{m.meaning}</p>
        </div>
      ),
    }));
  }, [currentItem, gameItems, difficulty]);

  // Auto-speak situation and phrase
  useAutoSpeak(`متى نقول: ${currentItem.when}؟`, currentIndex);
  useMemo(() => {
    if (ctx.state === 'idle') {
      ctx.start();
      setTimeout(() => speakNow(currentItem.phrase, { rate: 0.55 }), 1500);
    }
  }, [ctx]);

  const handleSelect = useCallback(
    (id: string) => {
      if (showFeedback) return;
      setSelectedId(id); setShowFeedback(true);
      const correct = id === currentItem.id;
      setFeedbackCorrect(correct);
      if (correct) {
        setCorrectCount((c) => c + 1); ctx.addScore(10);
        speakNow(currentItem.phrase, { rate: 0.55 });
      } else {
        ctx.addMistake(currentItem.id);
        setMistakeItems((m) => [...m, currentItem.id]);
      }
    },
    [showFeedback, currentItem, ctx, speakNow]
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
    } else { setCurrentIndex((i) => i + 1); }
  }, [currentIndex, correctCount, feedbackCorrect, totalRounds, ctx, onComplete, mistakeItems]);

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {showFeedback && <FeedbackOverlay correct={feedbackCorrect} onComplete={handleFeedbackDone} />}
      <p className="text-lg font-semibold text-ink/60">{currentIndex + 1} / {totalRounds}</p>

      <div className="bg-white rounded-card p-6 shadow-sm border-2 border-cloud text-center max-w-md w-full">
        <p className="text-sm text-ink/40 mb-2">متى نقول؟</p>
        <div className="bg-cream rounded-xl p-4 mb-3">
          <p className="text-lg font-bold">{currentItem.when}</p>
        </div>
        <AudioButton text={currentItem.phrase} size="md" label="استمع للعبارة" variant="text" />
        <p className="text-xs text-ink/30 mt-2">اختر العبارة الصحيحة لهذا الموقف</p>
      </div>

      <ChoiceGrid
        choices={choices} onSelect={handleSelect}
        selectedId={selectedId}
        correctId={showFeedback ? currentItem.id : null}
        showFeedback={showFeedback} columns={2}
      />
    </div>
  );
}

export default function IslamicMannersGame(props: GameProps) {
  return (
    <GameShell title="الآداب الإسلامية" onExit={props.onExit}>
      {() => <IslamicMannersInner {...props} />}
    </GameShell>
  );
}
