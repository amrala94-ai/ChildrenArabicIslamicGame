import { useState, useCallback, useMemo, useContext, useEffect } from 'react';
import type { GameProps } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { ArabicLetter } from '../shared/components/ArabicLetter';
import { AudioButton } from '../shared/components/AudioButton';
import { ChoiceGrid } from '../shared/components/ChoiceGrid';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { pickRandom } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { ARABIC_LETTERS } from '@/content/arabic/letters';
import { getNumbersUpTo } from '@/content/arabic/numbers';
import { getAllWords } from '@/content/words';

// Define all question types for the random mix
type QuestionType = 'letter-recognition' | 'letter-sounds' | 'number-recognition' | 'number-counting' | 'listen-pick' | 'word-reading';

interface Question {
  type: QuestionType;
  prompt: React.ReactNode;
  promptAudio?: () => Promise<void>;
  choices: Array<{ id: string; content: React.ReactNode }>;
  correctId: string;
  columns: 2 | 3 | 4;
}

const EMOJI_MAP: Record<string, string> = {
  cat: '🐱', dog: '🐶', fish: '🐠', bird: '🐦', horse: '🐴', rabbit: '🐰',
  lion: '🦁', elephant: '🐘', duck: '🦆', cow: '🐄', monkey: '🐵', sheep: '🐑',
  camel: '🐪', turtle: '🐢', butterfly: '🦋',
  red: '🔴', blue: '🔵', green: '🟢', yellow: '🟡', orange: '🟠', purple: '🟣',
  pink: '🩷', brown: '🟤', white: '⚪', black: '⚫', grey: '🔘', gold: '🟨',
};

const DOT_EMOJIS = ['⚫', '🔴', '🔵', '🟢', '🟡', '🟣', '🟠'];

const QUESTION_TYPES: QuestionType[] = [
  'letter-recognition', 'letter-sounds', 'number-recognition',
  'number-counting', 'listen-pick', 'word-reading',
];

function generateQuestion(type: QuestionType, usedIds: Set<string>): Question | null {
  switch (type) {
    case 'letter-recognition': {
      const letters = pickRandom(ARABIC_LETTERS, 10);
      const correct = letters.find((l) => !usedIds.has(`lr-${l.id}`)) ?? letters[0];
      usedIds.add(`lr-${correct.id}`);
      const others = letters.filter((l) => l.id !== correct.id);
      const distractors = pickRandom(others, 3);
      const all = [correct, ...distractors].sort(() => Math.random() - 0.5);
      return {
        type, correctId: correct.id,
        prompt: (
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 bg-white rounded-game border-2 border-cloud flex items-center justify-center shadow-sm">
              <ArabicLetter letter={correct.isolated} size="game" />
            </div>
            <AudioButton text={correct.isolated} size="md" onSpeak={() => audioService.speakLetter(correct)} />
          </div>
        ),
        choices: all.map((l) => ({ id: l.id, content: <ArabicLetter letter={l.isolated} size="game" /> })),
        columns: 4,
      };
    }
    case 'letter-sounds': {
      const letters = pickRandom(ARABIC_LETTERS, 8);
      const correct = letters.find((l) => !usedIds.has(`ls-${l.id}`)) ?? letters[0];
      usedIds.add(`ls-${correct.id}`);
      const others = letters.filter((l) => l.id !== correct.id);
      const distractors = pickRandom(others, 3);
      const all = [correct, ...distractors].sort(() => Math.random() - 0.5);
      return {
        type, correctId: correct.id,
        prompt: (
          <div className="flex flex-col items-center gap-3">
            <p className="text-sm text-ink/40">استمع للحرف واختره</p>
            <AudioButton text={correct.isolated} size="lg" onSpeak={() => audioService.speakLetter(correct)} />
          </div>
        ),
        choices: all.map((l) => ({ id: l.id, content: <ArabicLetter letter={l.isolated} size="game" /> })),
        columns: 4,
      };
    }
    case 'number-recognition': {
      const numbers = getNumbersUpTo(10).filter((n) => n.value >= 1);
      const correct = numbers.find((n) => !usedIds.has(`nr-${n.value}`)) ?? numbers[0];
      usedIds.add(`nr-${correct.value}`);
      const others = numbers.filter((n) => n.value !== correct.value);
      const distractors = pickRandom(others, 3);
      const all = [correct, ...distractors].sort(() => Math.random() - 0.5);
      return {
        type, correctId: String(correct.value),
        prompt: (
          <div className="w-24 h-24 bg-white rounded-game border-2 border-cloud flex items-center justify-center shadow-sm">
            <span className="text-5xl font-extrabold">{correct.numeral}</span>
          </div>
        ),
        choices: all.map((n) => ({ id: String(n.value), content: <span className="text-xl font-bold">{n.word}</span> })),
        columns: 4,
      };
    }
    case 'number-counting': {
      const numbers = getNumbersUpTo(10).filter((n) => n.value >= 1);
      const correct = numbers.find((n) => !usedIds.has(`nc-${n.value}`)) ?? numbers[0];
      usedIds.add(`nc-${correct.value}`);
      const others = numbers.filter((n) => n.value !== correct.value);
      const distractors = pickRandom(others, 3);
      const all = [correct, ...distractors].sort(() => Math.random() - 0.5);
      return {
        type, correctId: String(correct.value),
        prompt: (
          <div className="bg-white rounded-game border-2 border-cloud p-4 shadow-sm">
            <div className="flex flex-wrap gap-2 justify-center max-w-[180px]">
              {Array.from({ length: correct.value }, (_, i) => (
                <span key={i} className="text-xl">{DOT_EMOJIS[i % DOT_EMOJIS.length]}</span>
              ))}
            </div>
            <p className="text-xs text-ink/40 mt-2">كم عدد النقاط؟</p>
          </div>
        ),
        choices: all.map((n) => ({ id: String(n.value), content: <span className="text-2xl font-extrabold">{n.numeral}</span> })),
        columns: 4,
      };
    }
    case 'listen-pick': {
      const words = pickRandom(getAllWords(), 12);
      const correct = words.find((w) => !usedIds.has(`lp-${w.id}`)) ?? words[0];
      usedIds.add(`lp-${correct.id}`);
      const others = words.filter((w) => w.id !== correct.id);
      const distractors = pickRandom(others, 3);
      const all = [correct, ...distractors].sort(() => Math.random() - 0.5);
      return {
        type, correctId: correct.id,
        prompt: (
          <div className="flex flex-col items-center gap-3">
            <p className="text-sm text-ink/40">استمع واختر الصورة</p>
            <AudioButton text={correct.arabic} size="lg" onSpeak={() => audioService.speakWord(correct)} />
          </div>
        ),
        choices: all.map((w) => ({
          id: w.id,
          content: (
            <div className="flex flex-col items-center gap-1">
              <span className="text-3xl">{EMOJI_MAP[w.id] ?? '📝'}</span>
              <span className="text-xs font-semibold text-ink/60">{w.arabic}</span>
            </div>
          ),
        })),
        columns: 4,
      };
    }
    case 'word-reading': {
      const words = pickRandom(getAllWords(), 12);
      const correct = words.find((w) => !usedIds.has(`wr-${w.id}`)) ?? words[0];
      usedIds.add(`wr-${correct.id}`);
      const others = words.filter((w) => w.id !== correct.id);
      const distractors = pickRandom(others, 3);
      const all = [correct, ...distractors].sort(() => Math.random() - 0.5);
      return {
        type, correctId: correct.id,
        prompt: (
          <div className="w-32 h-24 bg-white rounded-game border-2 border-cloud flex items-center justify-center shadow-sm">
            <span className="text-3xl font-extrabold">{correct.arabic}</span>
          </div>
        ),
        choices: all.map((w) => ({
          id: w.id,
          content: (
            <div className="flex flex-col items-center gap-1">
              <span className="text-3xl">{EMOJI_MAP[w.id] ?? '📝'}</span>
            </div>
          ),
        })),
        columns: 4,
      };
    }
    default:
      return null;
  }
}

import { audioService } from '@/services/audio/AudioService';

function RandomMixInner({ onComplete }: GameProps) {
  const ctx = useContext(GameContext)!;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);

  const totalRounds = 15;

  // Generate all questions upfront
  useEffect(() => {
    if (questions.length === 0) {
      const usedIds = new Set<string>();
      const generated: Question[] = [];
      for (let i = 0; i < totalRounds; i++) {
        // Pick a random question type, avoiding repeats
        const availableTypes = QUESTION_TYPES.filter((t) => {
          const lastTwo = generated.slice(-2).map((q) => q.type);
          return !lastTwo.includes(t);
        });
        const typePool = availableTypes.length > 0 ? availableTypes : QUESTION_TYPES;
        const type = typePool[Math.floor(Math.random() * typePool.length)];
        const q = generateQuestion(type, usedIds);
        if (q) generated.push(q);
      }
      setQuestions(generated);
    }
  }, [questions.length]);

  const currentQuestion = questions[currentIndex] ?? null;

  useMemo(() => { if (ctx.state === 'idle') ctx.start(); }, [ctx]);

  const typeLabels: Record<QuestionType, string> = {
    'letter-recognition': 'حروف',
    'letter-sounds': 'أصوات',
    'number-recognition': 'أرقام',
    'number-counting': 'عد',
    'listen-pick': 'استماع',
    'word-reading': 'قراءة',
  };

  const handleSelect = useCallback(
    (id: string) => {
      if (showFeedback || !currentQuestion) return;
      setSelectedId(id);
      setShowFeedback(true);
      const correct = id === currentQuestion.correctId;
      setFeedbackCorrect(correct);
      if (correct) { setCorrectCount((c) => c + 1); ctx.addScore(10); }
      else { ctx.addMistake(currentQuestion.correctId); setMistakeItems((m) => [...m, currentQuestion.correctId]); }
    },
    [showFeedback, currentQuestion, ctx]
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
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, correctCount, feedbackCorrect, totalRounds, ctx, onComplete, mistakeItems]);

  if (!currentQuestion) {
    return <div className="flex items-center justify-center h-40 text-ink/40">جاري التحضير...</div>;
  }

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {showFeedback && <FeedbackOverlay correct={feedbackCorrect} onComplete={handleFeedbackDone} />}
      <div className="flex items-center gap-3">
        <span className="text-sm bg-cloud px-3 py-1 rounded-full text-ink/50">
          {typeLabels[currentQuestion.type]}
        </span>
        <p className="text-lg font-semibold text-ink/60">{currentIndex + 1} / {totalRounds}</p>
      </div>
      <div className="flex flex-col items-center gap-2">
        {currentQuestion.prompt}
      </div>
      <ChoiceGrid
        choices={currentQuestion.choices}
        onSelect={handleSelect}
        selectedId={selectedId}
        correctId={showFeedback ? currentQuestion.correctId : null}
        showFeedback={showFeedback}
        columns={currentQuestion.columns}
      />
    </div>
  );
}

export default function RandomMixGame(props: GameProps) {
  return (
    <GameShell title="اللعبة العشوائية" onExit={props.onExit}>
      {() => <RandomMixInner {...props} />}
    </GameShell>
  );
}
