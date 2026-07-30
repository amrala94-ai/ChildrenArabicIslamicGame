import { useState, useCallback, useMemo, useContext } from 'react';
import type { GameProps } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { AudioButton } from '../shared/components/AudioButton';
import { ChoiceGrid } from '../shared/components/ChoiceGrid';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { pickRandom } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { getAllWords } from '@/content/words';
import { useAudioStore } from '@/stores/audioStore';
import { useAutoSpeak } from '../shared/hooks/useAutoSpeak';

const EMOJI_MAP: Record<string, string> = {
  cat: '🐱', dog: '🐶', fish: '🐠', bird: '🐦', horse: '🐴', rabbit: '🐰',
  lion: '🦁', elephant: '🐘', duck: '🦆', cow: '🐄', monkey: '🐵', sheep: '🐑',
  camel: '🐪', turtle: '🐢', butterfly: '🦋',
  red: '🔴', blue: '🔵', green: '🟢', yellow: '🟡', orange: '🟠', purple: '🟣',
  pink: '🩷', brown: '🟤', white: '⚪', black: '⚫', grey: '🔘', gold: '🟨',
};

function WordReadingInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const { speakWord } = useAudioStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);

  const totalRounds = 8;
  const wordCount = difficulty === 'beginner' ? 6 : difficulty === 'intermediate' ? 12 : 27;
  const allWords = useMemo(() => getAllWords(), []);
  const gameWords = useMemo(() => pickRandom(allWords, wordCount), [allWords, wordCount]);
  const currentWord = gameWords[currentIndex % gameWords.length];

  const choices = useMemo(() => {
    const others = gameWords.filter((w) => w.id !== currentWord.id);
    const count = difficulty === 'beginner' ? 3 : 4;
    const distractors = pickRandom(others, count - 1);
    const all = [currentWord, ...distractors].sort(() => Math.random() - 0.5);
    return all.map((w) => ({
      id: w.id,
      content: (
        <div className="flex flex-col items-center gap-1">
          <span className="text-4xl">{EMOJI_MAP[w.id] ?? '📝'}</span>
        </div>
      ),
    }));
  }, [currentWord, gameWords, difficulty]);

  useMemo(() => { if (ctx.state === 'idle') ctx.start(); }, [ctx]);
  useAutoSpeak(`اقرأ الكلمة واختر الصورة: ${currentWord.arabic}`, currentIndex);

  const handleSelect = useCallback(
    (id: string) => {
      if (showFeedback) return;
      setSelectedId(id); setShowFeedback(true);
      const correct = id === currentWord.id;
      setFeedbackCorrect(correct);
      if (correct) { setCorrectCount((c) => c + 1); ctx.addScore(10); }
      else { ctx.addMistake(currentWord.id); setMistakeItems((m) => [...m, currentWord.id]); }
    },
    [showFeedback, currentWord, ctx]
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
      <div className="flex items-center gap-4">
        <div className="px-8 py-6 bg-white rounded-game border-2 border-cloud shadow-sm">
          <span className="text-4xl font-extrabold">{currentWord.arabic}</span>
        </div>
        <AudioButton text={currentWord.arabic} size="md" onSpeak={() => speakWord(currentWord)} />
      </div>
      <p className="text-sm text-ink/40">اختر الصورة الصحيحة للكلمة</p>
      <ChoiceGrid
        choices={choices} onSelect={handleSelect}
        selectedId={selectedId}
        correctId={showFeedback ? currentWord.id : null}
        showFeedback={showFeedback} columns={difficulty === 'beginner' ? 3 : 4}
      />
    </div>
  );
}

export default function WordReadingGame(props: GameProps) {
  return (
    <GameShell title="اقرأ واختر" onExit={props.onExit}>
      {() => <WordReadingInner {...props} />}
    </GameShell>
  );
}
