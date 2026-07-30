import { useState, useCallback, useMemo, useContext, useEffect, useRef } from 'react';
import type { GameProps } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { ChoiceGrid } from '../shared/components/ChoiceGrid';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { Button } from '@/components/ui';
import { pickRandom } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { SHORT_SURAHS } from '@/content/islamic';
import { quranAudio } from '@/services/audio/QuranAudioService';
import { audioService } from '@/services/audio/AudioService';
import { Volume2, Loader2 } from 'lucide-react';

function SurahQuizInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);
  const playedRef = useRef(false);

  const totalRounds = 6;
  const surahCount = difficulty === 'beginner' ? 4 : difficulty === 'intermediate' ? 6 : 8;

  const gameSurahs = useMemo(() => pickRandom(SHORT_SURAHS, surahCount), [surahCount]);
  const currentSurah = gameSurahs[currentIndex % gameSurahs.length];

  const choices = useMemo(() => {
    const others = gameSurahs.filter((s) => s.id !== currentSurah.id);
    const distractorCount = difficulty === 'beginner' ? 2 : 3;
    const distractors = pickRandom(others, distractorCount);
    const all = [currentSurah, ...distractors].sort(() => Math.random() - 0.5);
    return all.map((s) => ({
      id: s.id,
      content: (
        <div className="text-center">
          <span className="text-lg font-bold">{s.name}</span>
          <p className="text-xs text-ink/40">{s.meaning}</p>
        </div>
      ),
    }));
  }, [currentSurah, gameSurahs, difficulty]);

  // Play the recitation when round starts
  const playRecitation = useCallback(async () => {
    if (playedRef.current) return;
    playedRef.current = true;

    setAudioLoading(true);
    setAudioFailed(false);

    const success = await quranAudio.playFirstAyah(currentSurah.surahNumber);

    if (!success) {
      // Fall back to TTS
      setAudioFailed(true);
      const firstVerse = currentSurah.verses[0];
      if (firstVerse) {
        await audioService.speakNow(firstVerse, { rate: 0.5 });
      }
    }

    setAudioLoading(false);
  }, [currentSurah]);

  // Auto-start with recitation
  useEffect(() => {
    if (ctx.state === 'idle') {
      ctx.start();
      setTimeout(() => playRecitation(), 600);
    }
  }, [ctx]);

  // Reset played flag when moving to new round
  useEffect(() => {
    playedRef.current = false;
    if (ctx.state === 'playing') {
      setTimeout(() => playRecitation(), 300);
    }
  }, [currentIndex]);

  const handleReplay = useCallback(async () => {
    quranAudio.stop();
    setAudioLoading(true);
    setAudioFailed(false);
    const success = await quranAudio.playFirstAyah(currentSurah.surahNumber);
    if (!success) {
      setAudioFailed(true);
      await audioService.speakNow(currentSurah.verses[0], { rate: 0.5 });
    }
    setAudioLoading(false);
  }, [currentSurah]);

  const handleSelect = useCallback(
    (id: string) => {
      if (showFeedback) return;
      setSelectedId(id); setShowFeedback(true);
      const correct = id === currentSurah.id;
      setFeedbackCorrect(correct);
      if (correct) { setCorrectCount((c) => c + 1); ctx.addScore(10); }
      else { ctx.addMistake(currentSurah.id); setMistakeItems((m) => [...m, currentSurah.id]); }
    },
    [showFeedback, currentSurah, ctx]
  );

  const handleFeedbackDone = useCallback(() => {
    setShowFeedback(false); setSelectedId(null);
    quranAudio.stop();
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

  // Cleanup audio on unmount
  useEffect(() => {
    return () => { quranAudio.stop(); };
  }, []);

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {showFeedback && <FeedbackOverlay correct={feedbackCorrect} onComplete={handleFeedbackDone} />}
      <p className="text-lg font-semibold text-ink/60">{currentIndex + 1} / {totalRounds}</p>

      <div className="bg-white rounded-card p-6 shadow-sm border-2 border-cloud text-center max-w-md w-full">
        <p className="text-sm text-ink/40 mb-3">استمع للآية واختر اسم السورة</p>

        {/* Audio player */}
        <div className="bg-cream rounded-xl p-4 mb-4">
          {audioLoading ? (
            <div className="flex items-center justify-center gap-2 py-4 text-ink/50">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="text-sm">جاري تحميل التلاوة...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              {audioFailed ? (
                <p className="text-xs text-coral mb-2">تعذر تحميل التلاوة — استخدام الصوت الآلي</p>
              ) : (
                <p className="text-xs text-grass mb-2 font-semibold">🎙️ الشيخ مشاري العفاسي</p>
              )}
              <Button variant="primary" size="sm" onClick={handleReplay} disabled={audioLoading}>
                <Volume2 className="w-4 h-4" />
                استمع للآية
              </Button>
            </div>
          )}
        </div>

        {/* Verse text display */}
        <div className="bg-white rounded-xl border border-cloud p-3">
          <p className="text-xl font-bold leading-relaxed text-ink/80">{currentSurah.verses[0]}</p>
          {currentSurah.verses[1] && (
            <p className="text-lg text-ink/40 leading-relaxed mt-1">{currentSurah.verses[1]}</p>
          )}
        </div>
      </div>

      <ChoiceGrid
        choices={choices} onSelect={handleSelect}
        selectedId={selectedId}
        correctId={showFeedback ? currentSurah.id : null}
        showFeedback={showFeedback}
        columns={2}
      />
    </div>
  );
}

export default function SurahQuizGame(props: GameProps) {
  return (
    <GameShell title="تعرف على السور" onExit={props.onExit}>
      {() => <SurahQuizInner {...props} />}
    </GameShell>
  );
}
