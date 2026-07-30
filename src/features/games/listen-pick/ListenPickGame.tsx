import { useState, useCallback, useMemo, useContext } from 'react';
import type { GameProps, GameResult } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { AudioButton } from '../shared/components/AudioButton';
import { ChoiceGrid } from '../shared/components/ChoiceGrid';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { shuffle, pickRandom } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { getAllWords } from '@/content/words';
import { useAudioStore } from '@/stores/audioStore';

function ListenPickInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const { speakWord } = useAudioStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);

  const totalRounds = 8;
  const wordCount = difficulty === 'beginner' ? 8 : difficulty === 'intermediate' ? 16 : 27;

  const allWords = useMemo(() => getAllWords(), []);
  const gameWords = useMemo(() => pickRandom(allWords, wordCount), [allWords, wordCount]);
  const currentWord = gameWords[currentIndex % gameWords.length];

  const choices = useMemo(() => {
    const others = gameWords.filter((w) => w.id !== currentWord.id);
    const distractorCount = difficulty === 'beginner' ? 2 : 3;
    const distractors = pickRandom(others, distractorCount);
    return shuffle([currentWord, ...distractors]).map((w) => ({
      id: w.id,
      content: (
        <div className="flex flex-col items-center gap-1 p-1">
          <div className="w-16 h-16 bg-cloud rounded-lg flex items-center justify-center text-3xl">
            {w.imageUrl ? (
              <span className="text-3xl">{getEmojiForWord(w.id)}</span>
            ) : (
              <span className="text-lg font-bold">{w.arabic}</span>
            )}
          </div>
          <span className="text-xs font-semibold text-ink/60">{w.arabic}</span>
        </div>
      ),
    }));
  }, [currentWord, gameWords, difficulty]);

  // Play the word audio on round start — cancels any previous audio
  useMemo(() => {
    if (ctx.state === 'playing' && !showFeedback) {
      speakWord(currentWord);
    }
  }, [currentIndex, ctx.state]);

  // Auto-start
  useMemo(() => {
    if (ctx.state === 'idle') {
      ctx.start();
      setTimeout(() => speakWord(currentWord), 800);
    }
  }, [ctx]);

  const handleSelect = useCallback(
    (id: string) => {
      if (showFeedback) return;
      setSelectedId(id);
      setShowFeedback(true);

      const correct = id === currentWord.id;
      setFeedbackCorrect(correct);

      if (correct) {
        setCorrectCount((c) => c + 1);
        ctx.addScore(10);
      } else {
        ctx.addMistake(currentWord.id);
        setMistakeItems((m) => [...m, currentWord.id]);
      }
    },
    [showFeedback, currentWord, ctx]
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

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {showFeedback && (
        <FeedbackOverlay correct={feedbackCorrect} onComplete={handleFeedbackDone} />
      )}

      <p className="text-lg font-semibold text-ink/60">
        {currentIndex + 1} / {totalRounds}
      </p>

      <div className="flex flex-col items-center gap-3">
        <p className="text-sm text-ink/40">استمع واختر الصورة الصحيحة</p>
        <AudioButton text={currentWord.arabic} size="lg" />
        <p className="text-xs text-ink/30">اضغط للاستماع مرة أخرى</p>
      </div>

      <ChoiceGrid
        choices={choices}
        onSelect={handleSelect}
        selectedId={selectedId}
        correctId={showFeedback ? currentWord.id : null}
        showFeedback={showFeedback}
        columns={difficulty === 'beginner' ? 2 : 4}
      />
    </div>
  );
}

// Simple emoji mapping until we have actual images
const emojiMap: Record<string, string> = {
  cat: '🐱', dog: '🐶', fish: '🐠', bird: '🐦', horse: '🐴', rabbit: '🐰',
  lion: '🦁', elephant: '🐘', duck: '🦆', cow: '🐄', monkey: '🐵', sheep: '🐑',
  camel: '🐪', turtle: '🐢', butterfly: '🦋',
  red: '🔴', blue: '🔵', green: '🟢', yellow: '🟡', orange: '🟠', purple: '🟣',
  pink: '🩷', brown: '🟤', white: '⚪', black: '⚫', grey: '🔘', gold: '🟨',
};

function getEmojiForWord(id: string): string {
  return emojiMap[id] ?? '📝';
}

export default function ListenPickGame(props: GameProps) {
  return (
    <GameShell title="استمع واختر" onExit={props.onExit}>
      {() => <ListenPickInner {...props} />}
    </GameShell>
  );
}
