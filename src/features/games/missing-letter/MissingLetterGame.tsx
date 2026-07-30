import { useState, useCallback, useMemo, useContext } from 'react';
import type { GameProps } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { AudioButton } from '../shared/components/AudioButton';
import { ChoiceGrid } from '../shared/components/ChoiceGrid';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { pickRandom } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { READING_WORDS } from '@/content/words/reading';
import { useAudioStore } from '@/stores/audioStore';
import { useAutoSpeak } from '../shared/hooks/useAutoSpeak';

function MissingLetterInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const { speakNow } = useAudioStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);

  const maxLength = difficulty === 'beginner' ? 3 : difficulty === 'intermediate' ? 4 : 5;
  const totalRounds = 8;

  const gameWords = useMemo(
    () => pickRandom(READING_WORDS.filter((w) => w.length <= maxLength && w.length >= 3), totalRounds + 3),
    [maxLength]
  );
  const currentWord = gameWords[currentIndex % gameWords.length];

  // Pick a random letter position to hide, and generate choices
  const roundData = useMemo(() => {
    const missingIndex = Math.floor(Math.random() * currentWord.letters.length);
    const correctLetter = currentWord.letters[missingIndex];

    // Generate distractor letters from other words
    const allLetters = READING_WORDS.flatMap((w) => w.letters);
    const uniqueLetters = [...new Set(allLetters)].filter((l) => l !== correctLetter);
    const distractorCount = difficulty === 'beginner' ? 2 : 3;
    const distractors = pickRandom(uniqueLetters, distractorCount);
    const choices = [correctLetter, ...distractors].sort(() => Math.random() - 0.5);

    return { missingIndex, correctLetter, choices };
  }, [currentWord, difficulty]);

  useMemo(() => { if (ctx.state === 'idle') ctx.start(); }, [ctx]);
  useAutoSpeak('اختر الحرف الناقص في الكلمة', currentIndex);

  const handleSelect = useCallback(
    (letter: string) => {
      if (showFeedback) return;
      setSelectedId(letter);
      setShowFeedback(true);
      const correct = letter === roundData.correctLetter;
      setFeedbackCorrect(correct);
      if (correct) {
        setCorrectCount((c) => c + 1);
        ctx.addScore(10);
        speakNow(currentWord.arabic, { rate: 0.6 });
      } else {
        ctx.addMistake(currentWord.id);
        setMistakeItems((m) => [...m, currentWord.id]);
      }
    },
    [showFeedback, roundData, currentWord, ctx, speakNow]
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
        <div className="flex items-center justify-center gap-3 mb-4">
          <span className="text-5xl">{currentWord.emoji}</span>
          <AudioButton text={currentWord.arabic} size="sm" onSpeak={() => speakNow(currentWord.arabic, { rate: 0.6 })} />
        </div>
        <p className="text-sm text-ink/40 mb-4">اختر الحرف الناقص</p>

        {/* Word with missing letter highlighted */}
        <div className="flex justify-center gap-1 mb-4 text-3xl font-extrabold" dir="rtl">
          {currentWord.letters.map((letter, i) => (
            <span
              key={i}
              className={`w-12 h-14 rounded-xl border-2 flex items-center justify-center ${
                i === roundData.missingIndex
                  ? 'border-coral border-dashed bg-coral/10 text-coral'
                  : 'border-transparent'
              }`}
            >
              {i === roundData.missingIndex ? '؟' : letter}
            </span>
          ))}
        </div>
      </div>

      <ChoiceGrid
        choices={roundData.choices.map((l) => ({
          id: l,
          content: <span className="text-3xl font-extrabold">{l}</span>,
        }))}
        onSelect={handleSelect}
        selectedId={selectedId}
        correctId={showFeedback ? roundData.correctLetter : null}
        showFeedback={showFeedback}
        columns={4}
      />
    </div>
  );
}

export default function MissingLetterGame(props: GameProps) {
  return (
    <GameShell title="الحرف الناقص" onExit={props.onExit}>
      {() => <MissingLetterInner {...props} />}
    </GameShell>
  );
}
