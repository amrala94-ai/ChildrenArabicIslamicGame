import { useState, useCallback, useMemo, useRef, useContext } from 'react';
import type { GameProps, GameResult } from '@/features/games/types';
import { GameShell } from '@/features/game-engine/GameShell';
import { GameContext } from '@/features/game-engine/GameContext';
import { AudioButton } from '../shared/components/AudioButton';
import { createGameResult } from '../shared/utils/scoring';
import { pickRandom } from '../shared/utils/shuffling';
import { ARABIC_LETTERS } from '@/content/arabic/letters';
import { Button } from '@/components/ui';
import { useAudioStore } from '@/stores/audioStore';
import { Eraser, ArrowLeft, ArrowRight } from 'lucide-react';

function LetterTracingInner({ onComplete, difficulty }: GameProps) {
  const ctx = useContext(GameContext)!;
  const { speakLetter } = useAudioStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [paths, setPaths] = useState<Array<{ x: number; y: number }[]>>([]);

  const letterCount = difficulty === 'beginner' ? 5 : difficulty === 'intermediate' ? 10 : 15;
  const gameLetters = useMemo(() => pickRandom(ARABIC_LETTERS, letterCount), [letterCount]);
  const currentLetter = gameLetters[currentIndex];

  // Auto-start
  useMemo(() => {
    if (ctx.state === 'idle') ctx.start();
  }, [ctx]);

  const startDrawing = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const point = getCanvasPoint(e);
    setPaths((p) => [...p, [point]]);
  }, []);

  const draw = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (!isDrawing) return;
      const point = getCanvasPoint(e);
      setPaths((p) => {
        const updated = [...p];
        updated[updated.length - 1] = [...updated[updated.length - 1], point];
        return updated;
      });
      setHasDrawn(true);
      renderCanvas();
    },
    [isDrawing]
  );

  const stopDrawing = useCallback(() => {
    setIsDrawing(false);
  }, []);

  const getCanvasPoint = (e: React.MouseEvent | React.TouchEvent): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    ctx2d.clearRect(0, 0, canvas.width, canvas.height);

    // Draw guide letter (light gray, large)
    ctx2d.font = '180px Cairo';
    ctx2d.fillStyle = '#E8E8E8';
    ctx2d.textAlign = 'center';
    ctx2d.textBaseline = 'middle';
    ctx2d.fillText(currentLetter.isolated, canvas.width / 2, canvas.height / 2);

    // Draw user paths
    paths.forEach((path) => {
      if (path.length < 2) return;
      ctx2d.beginPath();
      ctx2d.moveTo(path[0].x, path[0].y);
      path.slice(1).forEach((p) => ctx2d.lineTo(p.x, p.y));
      ctx2d.strokeStyle = '#FF8A80';
      ctx2d.lineWidth = 8;
      ctx2d.lineCap = 'round';
      ctx2d.lineJoin = 'round';
      ctx2d.stroke();
    });
  }, [currentLetter, paths]);

  // Render canvas when paths change
  useMemo(() => {
    if (typeof window !== 'undefined') {
      requestAnimationFrame(renderCanvas);
    }
  }, [paths, renderCanvas]);

  const clearCanvas = useCallback(() => {
    setPaths([]);
    setHasDrawn(false);
  }, []);

  const handleNext = useCallback(() => {
    ctx.addScore(hasDrawn ? 8 : 2);

    if (currentIndex + 1 >= gameLetters.length) {
      const result: GameResult = createGameResult({
        score: (currentIndex + 1) * 8,
        maxScore: gameLetters.length * 10,
        accuracy: hasDrawn ? 0.8 : 0.2,
        durationSeconds: ctx.elapsedSeconds,
        mistakes: [],
      });
      ctx.complete(result);
      onComplete(result);
    } else {
      setCurrentIndex((i) => i + 1);
      setPaths([]);
      setHasDrawn(false);
    }
  }, [currentIndex, hasDrawn, gameLetters.length, ctx, onComplete]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setPaths([]);
      setHasDrawn(false);
    }
  }, [currentIndex]);

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <p className="text-lg font-semibold text-ink/60">
        {currentIndex + 1} / {gameLetters.length}
      </p>

      <div className="flex items-center gap-4 mb-2">
        <AudioButton text={currentLetter.isolated} size="md" label="استمع للحرف" variant="text" onSpeak={() => speakLetter(currentLetter)} />
      </div>

      <div
        className="relative bg-white rounded-game shadow-sm border-2 border-cloud overflow-hidden tracing"
        style={{ width: 300, height: 300 }}
      >
        <canvas
          ref={canvasRef}
          width={300}
          height={300}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="absolute inset-0 cursor-crosshair"
        />
      </div>

      <div className="flex items-center gap-3">
        <Button variant="secondary" size="sm" onClick={handlePrev} disabled={currentIndex === 0}>
          <ArrowRight className="w-4 h-4" />
          السابق
        </Button>
        <Button variant="secondary" size="sm" onClick={clearCanvas}>
          <Eraser className="w-4 h-4" />
          مسح
        </Button>
        <Button variant="primary" size="sm" onClick={handleNext}>
          التالي
          <ArrowLeft className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

export default function LetterTracingGame(props: GameProps) {
  return (
    <GameShell title="تتبع الحروف" onExit={props.onExit}>
      {() => <LetterTracingInner {...props} />}
    </GameShell>
  );
}
