import { useState, useCallback, useMemo, useContext } from 'react';
import type { GameProps } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { ChoiceGrid } from '../shared/components/ChoiceGrid';
import { FeedbackOverlay } from '../shared/components/FeedbackOverlay';
import { pickRandom } from '../shared/utils/shuffling';
import { createGameResult } from '../shared/utils/scoring';
import { PILLARS_OF_ISLAM, PILLARS_OF_IMAN } from '@/content/islamic';
import { useAutoSpeak } from '../shared/hooks/useAutoSpeak';

interface QuizQuestion {
  question: string;
  correctId: string;
  choices: Array<{ id: string; content: React.ReactNode }>;
}

const ALL_PILLARS = [...PILLARS_OF_ISLAM, ...PILLARS_OF_IMAN];

function generateQuestions(count: number): QuizQuestion[] {
  const questions: QuizQuestion[] = [];

  // Type 1: "What is the [Nth] pillar of Islam?"
  PILLARS_OF_ISLAM.forEach((p) => {
    const others = ALL_PILLARS.filter((x) => x.id !== p.id);
    const distractors = pickRandom(others, 3);
    const all = [p, ...distractors].sort(() => Math.random() - 0.5);
    questions.push({
      question: `ما هو الركن ${p.order === 1 ? 'الأول' : p.order === 2 ? 'الثاني' : p.order === 3 ? 'الثالث' : p.order === 4 ? 'الرابع' : 'الخامس'} من أركان الإسلام؟`,
      correctId: p.id,
      choices: all.map((x) => ({
        id: x.id,
        content: (
          <div className="text-center">
            <span className="text-2xl">{x.icon}</span>
            <p className="text-sm font-bold">{x.title}</p>
          </div>
        ),
      })),
    });
  });

  // Type 2: "What is the [Nth] pillar of Iman?"
  PILLARS_OF_IMAN.forEach((p) => {
    const others = ALL_PILLARS.filter((x) => x.id !== p.id);
    const distractors = pickRandom(others, 3);
    const all = [p, ...distractors].sort(() => Math.random() - 0.5);
    questions.push({
      question: `ما هو الركن ${p.order === 1 ? 'الأول' : p.order === 2 ? 'الثاني' : p.order === 3 ? 'الثالث' : p.order === 4 ? 'الرابع' : p.order === 5 ? 'الخامس' : 'السادس'} من أركان الإيمان؟`,
      correctId: p.id,
      choices: all.map((x) => ({
        id: x.id,
        content: (
          <div className="text-center">
            <span className="text-2xl">{x.icon}</span>
            <p className="text-sm font-bold">{x.title}</p>
          </div>
        ),
      })),
    });
  });

  // Type 3: Match description to pillar
  [...PILLARS_OF_ISLAM, ...PILLARS_OF_IMAN].forEach((p) => {
    const others = ALL_PILLARS.filter((x) => x.id !== p.id);
    const distractors = pickRandom(others, 3);
    const all = [p, ...distractors].sort(() => Math.random() - 0.5);
    questions.push({
      question: p.description,
      correctId: p.id,
      choices: all.map((x) => ({
        id: x.id,
        content: (
          <div className="text-center">
            <span className="text-2xl">{x.icon}</span>
            <p className="text-sm font-bold">{x.title}</p>
          </div>
        ),
      })),
    });
  });

  return pickRandom(questions, count);
}

function PillarsQuizInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeItems, setMistakeItems] = useState<string[]>([]);

  const totalRounds = difficulty === 'beginner' ? 6 : difficulty === 'intermediate' ? 10 : 15;

  const questions = useMemo(() => generateQuestions(totalRounds), [totalRounds]);
  const currentQ = questions[currentIndex];

  useMemo(() => { if (ctx.state === 'idle') ctx.start(); }, [ctx]);
  // Auto-speak the question text for pre-readers
  useAutoSpeak(currentQ?.question ?? null, currentIndex);

  const handleSelect = useCallback(
    (id: string) => {
      if (showFeedback) return;
      setSelectedId(id); setShowFeedback(true);
      const correct = id === currentQ.correctId;
      setFeedbackCorrect(correct);
      if (correct) { setCorrectCount((c) => c + 1); ctx.addScore(10); }
      else { ctx.addMistake(currentQ.correctId); setMistakeItems((m) => [...m, currentQ.correctId]); }
    },
    [showFeedback, currentQ, ctx]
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

  if (!currentQ) return null;

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {showFeedback && <FeedbackOverlay correct={feedbackCorrect} onComplete={handleFeedbackDone} />}
      <p className="text-lg font-semibold text-ink/60">{currentIndex + 1} / {totalRounds}</p>
      <div className="bg-white rounded-card p-6 shadow-sm border-2 border-cloud text-center max-w-md w-full">
        <p className="text-lg font-bold text-ink">{currentQ.question}</p>
      </div>
      <ChoiceGrid
        choices={currentQ.choices} onSelect={handleSelect}
        selectedId={selectedId}
        correctId={showFeedback ? currentQ.correctId : null}
        showFeedback={showFeedback} columns={2}
      />
    </div>
  );
}

export default function PillarsQuizGame(props: GameProps) {
  return (
    <GameShell title="أركان الإسلام والإيمان" onExit={props.onExit}>
      {() => <PillarsQuizInner {...props} />}
    </GameShell>
  );
}
