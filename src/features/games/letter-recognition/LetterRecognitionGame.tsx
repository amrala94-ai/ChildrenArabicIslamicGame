import { useState, useCallback, useMemo, useContext } from 'react';
import type { GameProps, GameResult } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { ArabicLetter } from '../shared/components/ArabicLetter';
import { AudioButton } from '../shared/components/AudioButton';
import { ChoiceGrid } from '../shared/components/ChoiceGrid';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { shuffle, pickRandom } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { ARABIC_LETTERS } from '@/content/arabic/letters';
import { useAudioStore } from '@/stores/audioStore';
import { useAutoSpeak } from '../shared/hooks/useAutoSpeak';

function LetterRecognitionInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const { speakLetter } = useAudioStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);

  const letterCount = difficulty === 'beginner' ? 6 : difficulty === 'intermediate' ? 12 : 28;
  const totalRounds = 8;

  const gameLetters = useMemo(() => pickRandom(ARABIC_LETTERS, letterCount), [letterCount]);

  const currentLetter = gameLetters[currentIndex % gameLetters.length];

  const choices = useMemo(() => {
    const other = gameLetters.filter((l) => l.id !== currentLetter.id);
    const distractorCount = difficulty === 'beginner' ? 3 : difficulty === 'intermediate' ? 5 : 7;
    const distractors = pickRandom(other, distractorCount);
    return shuffle([
      { id: currentLetter.id, content: <ArabicLetter letter={currentLetter.isolated} size="game" /> },
      ...distractors.map((l) => ({
        id: l.id,
        content: <ArabicLetter letter={l.isolated} size="game" />,
      })),
    ]);
  }, [currentLetter, gameLetters, difficulty]);

  const handleSelect = useCallback(
    (id: string) => {
      if (showFeedback) return;
      setSelectedId(id);
      setShowFeedback(true);

      const correct = id === currentLetter.id;
      setFeedbackCorrect(correct);

      if (correct) {
        setCorrectCount((c) => c + 1);
        ctx.addScore(10);
        // Speak the letter sound on correct answer
        speakLetter(currentLetter);
      } else {
        ctx.addMistake(currentLetter.id);
        setMistakeItems((m) => [...m, currentLetter.id]);
      }
    },
    [showFeedback, currentLetter, ctx, speakLetter]
  );

  const handleFeedbackDone = useCallback(() => {
    setShowFeedback(false);
    setSelectedId(null);

    if (currentIndex + 1 >= totalRounds) {
      const accuracy = (correctCount + (feedbackCorrect ? 1 : 0)) / totalRounds;
      const result: GameResult = createGameResult({
        score: (correctCount + (feedbackCorrect ? 1 : 0)) * 10,
        maxScore: totalRounds * 10,
        accuracy,
        durationSeconds: ctx.elapsedSeconds,
        mistakes: mistakeItems,
      });
      ctx.complete(result);
      onComplete(result);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, correctCount, feedbackCorrect, totalRounds, ctx, onComplete, mistakeItems]);

  // Auto-speak for pre-readers
  useAutoSpeak('اختر الحرف الصحيح', currentIndex);

  // Auto-start
  useMemo(() => {
    if (ctx.state === 'idle') {
      ctx.start();
      setTimeout(() => speakLetter(currentLetter), 500);
    }
  }, [ctx, speakLetter, currentLetter]);

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {showFeedback && (
        <FeedbackOverlay correct={feedbackCorrect} onComplete={handleFeedbackDone} />
      )}

      <div className="text-center">
        <p className="text-lg font-semibold text-ink/60 mb-2">
          {currentIndex + 1} / {totalRounds}
        </p>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-28 h-28 bg-white rounded-game border-2 border-cloud flex items-center justify-center shadow-sm">
            <ArabicLetter letter={currentLetter.isolated} size="game" />
          </div>
          <AudioButton text={currentLetter.isolated} size="md" onSpeak={() => speakLetter(currentLetter)} />
        </div>
        <p className="text-sm text-ink/40">اختر الحرف الصحيح</p>
      </div>

      <ChoiceGrid
        choices={choices}
        onSelect={handleSelect}
        selectedId={selectedId}
        correctId={showFeedback ? currentLetter.id : null}
        showFeedback={showFeedback}
        columns={difficulty === 'beginner' ? 2 : difficulty === 'intermediate' ? 3 : 4}
      />
    </div>
  );
}

export default function LetterRecognitionGame(props: GameProps) {
  return (
    <GameShell title="تعرف على الحروف" progress={props.difficulty === 'beginner' ? undefined : undefined} onExit={props.onExit}>
      {() => <LetterRecognitionInner {...props} />}
    </GameShell>
  );
}
