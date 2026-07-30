import { useState, useCallback, useMemo, useContext, useRef } from 'react';
import type { GameProps } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { AudioButton } from '../shared/components/AudioButton';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { Button } from '@/components/ui';
import { pickRandom } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { getAllWords } from '@/content/words';
import { useAudioStore } from '@/stores/audioStore';
import { isSpeechMatch } from '@/lib/arabicUtils';
import { Mic, MicOff, ArrowLeft, Check, X } from 'lucide-react';

const emojiMap: Record<string, string> = {
  cat: '🐱', dog: '🐶', fish: '🐠', bird: '🐦', horse: '🐴', rabbit: '🐰',
  lion: '🦁', elephant: '🐘', duck: '🦆', cow: '🐄', monkey: '🐵', sheep: '🐑',
  camel: '🐪', turtle: '🐢', butterfly: '🦋',
  red: '🔴', blue: '🔵', green: '🟢', yellow: '🟡', orange: '🟠', purple: '🟣',
  pink: '🩷', brown: '🟤', white: '⚪', black: '⚫', grey: '🔘', gold: '🟨',
};

function PictureNamingInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const { speakWord } = useAudioStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [state, setState] = useState<'ready' | 'listening' | 'result' | 'self-assess'>('ready');
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const totalRounds = 6;
  const wordCount = difficulty === 'beginner' ? 6 : difficulty === 'intermediate' ? 12 : 27;

  const allWords = useMemo(() => getAllWords(), []);
  const gameWords = useMemo(() => pickRandom(allWords, wordCount), [allWords, wordCount]);
  const currentWord = gameWords[currentIndex % gameWords.length];

  const hasSpeechRecognition = typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  useMemo(() => { if (ctx.state === 'idle') ctx.start(); }, [ctx]);

  const cleanup = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* already stopped */ }
      recognitionRef.current = null;
    }
  }, []);

  const handleResult = useCallback((isCorrect: boolean, heard: string) => {
    setTranscript(heard);
    setFeedback(isCorrect ? 'correct' : 'incorrect');

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      ctx.addScore(10);
      setState('result');
      setTimeout(handleNext, 1500);
    } else {
      // Speech recognition might have misheard — give the child a chance to self-assess
      ctx.addMistake(currentWord.id);
      setMistakeItems((m) => [...m, currentWord.id]);
      setState('self-assess');
    }
  }, [currentWord, ctx]);

  const startListening = useCallback(() => {
    if (!hasSpeechRecognition) {
      // No mic: skip to self-assessment
      setState('self-assess');
      return;
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    cleanup();

    const recognition = new SR();
    recognition.lang = 'ar-SA';
    recognition.interimResults = false;
    recognition.maxAlternatives = 5;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const results: string[] = [];
      for (let i = 0; i < event.results.length; i++) {
        for (let j = 0; j < event.results[i].length; j++) {
          results.push(event.results[i][j].transcript.trim());
        }
      }

      // Try matching against all recognition alternatives
      const isCorrect = results.some((r) => isSpeechMatch(currentWord.arabic, r));
      handleResult(isCorrect, results[0] || '');
    };

    recognition.onerror = () => {
      setState('self-assess');
      setTranscript('');
    };

    recognition.onend = () => setState((s) => (s === 'listening' ? 'ready' : s));

    recognitionRef.current = recognition;
    recognition.start();
    setTranscript('');
    setState('listening');
  }, [hasSpeechRecognition, currentWord, cleanup, handleResult]);

  const handleSelfAssess = useCallback((saidCorrectly: boolean) => {
    if (saidCorrectly) {
      setCorrectCount((c) => c + 1);
      ctx.addScore(8); // Partial credit for self-assessed correctness
      setFeedback('correct');
      // Play the correct pronunciation so they can hear it
      speakWord(currentWord);
    } else {
      setFeedback('incorrect');
      // Play the correct pronunciation
      speakWord(currentWord);
    }
    setState('result');
    setTimeout(handleNext, 2000);
  }, [currentWord, ctx, speakWord]);

  const handleNext = useCallback(() => {
    cleanup();
    setState('ready');
    setFeedback(null);
    setTranscript('');

    if (currentIndex + 1 >= totalRounds) {
      const result = createGameResult({
        score: correctCount * 10, maxScore: totalRounds * 10,
        accuracy: correctCount / totalRounds,
        durationSeconds: ctx.elapsedSeconds, mistakes: mistakeItems,
      });
      ctx.complete(result); onComplete(result);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, correctCount, totalRounds, ctx, onComplete, mistakeItems, cleanup]);

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {state === 'result' && feedback && (
        <FeedbackOverlay correct={feedback === 'correct'} onComplete={() => {}} duration={1200} />
      )}
      <p className="text-lg font-semibold text-ink/60">{currentIndex + 1} / {totalRounds}</p>

      <div className="bg-white rounded-card p-6 shadow-sm border-2 border-cloud text-center max-w-sm w-full">
        <div className="text-7xl mb-4">{emojiMap[currentWord.id] ?? '📝'}</div>
        <p className="text-sm text-ink/40 mb-4">ماذا ترى في الصورة؟ قل الكلمة بالعربية</p>

        {/* Speech recognition result */}
        {transcript && (
          <div className={`p-3 rounded-xl mb-3 ${feedback === 'correct' ? 'bg-grass/10 text-grass' : 'bg-coral/10 text-coral'}`}>
            <p className="text-xs opacity-70 mb-1">سمعتُ:</p>
            <p className="text-lg font-bold">"{transcript}"</p>
          </div>
        )}

        {/* Normal flow: listen button */}
        {state !== 'self-assess' && state !== 'result' && (
          <div className="flex items-center gap-3 justify-center">
            <Button
              onClick={startListening}
              disabled={state === 'listening'}
              variant={state === 'listening' ? 'success' : 'primary'}
              size="md"
            >
              {state === 'listening' ? (
                <><MicOff className="w-5 h-5 animate-pulse" /> استمع...</>
              ) : (
                <><Mic className="w-5 h-5" /> تحدث الآن</>
              )}
            </Button>
            <AudioButton text={currentWord.arabic} size="sm" onSpeak={() => speakWord(currentWord)} />
          </div>
        )}

        {/* Self-assessment fallback */}
        {state === 'self-assess' && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-ink/70">
              هل قلتَ "{currentWord.arabic}"؟
            </p>
            {transcript && (
              <p className="text-xs text-ink/40">سمع الكمبيوتر: "{transcript}"</p>
            )}
            <div className="flex gap-3 justify-center">
              <Button variant="success" size="md" onClick={() => handleSelfAssess(true)}>
                <Check className="w-5 h-5" /> نعم
              </Button>
              <Button variant="danger" size="md" onClick={() => handleSelfAssess(false)}>
                <X className="w-5 h-5" /> لا
              </Button>
            </div>
            <p className="text-xs text-ink/30">أحياناً لا يسمع الكمبيوتر بوضوح — هذا طبيعي!</p>
          </div>
        )}
      </div>

      <Button variant="ghost" size="sm" onClick={handleNext}>
        تخطي <ArrowLeft className="w-4 h-4" />
      </Button>
    </div>
  );
}

export default function PictureNamingGame(props: GameProps) {
  return (
    <GameShell title="سمي الصورة" onExit={props.onExit}>
      {() => <PictureNamingInner {...props} />}
    </GameShell>
  );
}
