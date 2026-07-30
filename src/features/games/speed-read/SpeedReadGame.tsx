import { useState, useCallback, useMemo, useContext, useEffect, useRef } from 'react';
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
import { EyeOff } from 'lucide-react';

function SpeedReadInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const { speakNow } = useAudioStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);
  const [wordVisible, setWordVisible] = useState(true);
  const [phase, setPhase] = useState<'show' | 'hide' | 'choose'>('show');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const maxLength = difficulty === 'beginner' ? 3 : difficulty === 'intermediate' ? 4 : 5;
  const totalRounds = 8;
  const showDuration = difficulty === 'beginner' ? 3000 : difficulty === 'intermediate' ? 2000 : 1500;

  const filteredWords = useMemo(
    () => READING_WORDS.filter((w) => w.length <= maxLength && w.length >= 2),
    [maxLength]
  );
  const gameWords = useMemo(
    () => pickRandom(filteredWords, totalRounds + 3),
    [filteredWords]
  );
  const currentWord = gameWords[currentIndex % gameWords.length];

  const choices = useMemo(() => {
    const others = gameWords.filter((w) => w.id !== currentWord.id);
    const distractors = pickRandom(others, 3);
    const all = [currentWord, ...distractors].sort(() => Math.random() - 0.5);
    return all.map((w) => ({
      id: w.id,
      content: (
        <div className="flex flex-col items-center gap-1">
          <span className="text-3xl">{w.emoji}</span>
          <span className="text-xs font-semibold text-ink/60">{w.meaning}</span>
        </div>
      ),
    }));
  }, [currentWord, gameWords]);

  // Show word then hide it
  useEffect(() => {
    if (ctx.state !== 'playing') return;
    setPhase('show');
    setWordVisible(true);

    timerRef.current = setTimeout(() => {
      setWordVisible(false);
      setPhase('choose');
    }, showDuration);

    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [currentIndex, ctx.state]);

  useMemo(() => { if (ctx.state === 'idle') ctx.start(); }, [ctx]);
  useAutoSpeak('اقرأ الكلمة بسرعة قبل أن تختفي', currentIndex);

  const handleSelect = useCallback(
    (id: string) => {
      if (showFeedback || phase !== 'choose') return;
      if (timerRef.current) clearTimeout(timerRef.current);
      setSelectedId(id); setShowFeedback(true);
      setWordVisible(true); // Show the word again for feedback
      const correct = id === currentWord.id;
      setFeedbackCorrect(correct);
      if (correct) { setCorrectCount((c) => c + 1); ctx.addScore(10); }
      else { ctx.addMistake(currentWord.id); setMistakeItems((m) => [...m, currentWord.id]); }
    },
    [showFeedback, phase, currentWord, ctx]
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
        <p className="text-sm text-ink/40 mb-4">
          {phase === 'show' ? 'اقرأ الكلمة بسرعة!' : 'اختر الصورة الصحيحة'}
        </p>

        {/* Word display */}
        <div className={`h-24 flex items-center justify-center mb-4 rounded-xl transition-all ${
          wordVisible ? 'bg-cream' : 'bg-cloud'
        }`}>
          {wordVisible ? (
            <span className="text-4xl font-extrabold text-ink">{currentWord.arabic}</span>
          ) : (
            <div className="flex items-center gap-2 text-ink/30">
              <EyeOff className="w-6 h-6" />
              <span className="text-sm">ما الكلمة التي رأيتها؟</span>
            </div>
          )}
        </div>

        {wordVisible && phase === 'show' && (
          <div className="flex items-center justify-center gap-3 mb-3">
            <AudioButton text={currentWord.arabic} size="sm" onSpeak={() => speakNow(currentWord.arabic, { rate: 0.6 })} />
          </div>
        )}

        {wordVisible && phase === 'show' && (
          <p className="text-xs text-ink/30 animate-pulse">ستختفي الكلمة بعد ثوانٍ...</p>
        )}
      </div>

      <ChoiceGrid
        choices={choices}
        onSelect={handleSelect}
        selectedId={selectedId}
        correctId={showFeedback ? currentWord.id : null}
        showFeedback={showFeedback}
        columns={4}
      />
    </div>
  );
}

export default function SpeedReadGame(props: GameProps) {
  return (
    <GameShell title="القراءة السريعة" onExit={props.onExit}>
      {() => <SpeedReadInner {...props} />}
    </GameShell>
  );
}
