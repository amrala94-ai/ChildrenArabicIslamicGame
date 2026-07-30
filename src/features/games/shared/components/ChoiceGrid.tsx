import type { ReactNode } from 'react';

interface ChoiceGridProps {
  choices: Array<{
    id: string;
    content: ReactNode;
    disabled?: boolean;
  }>;
  onSelect: (id: string) => void;
  selectedId?: string | null;
  correctId?: string | null;
  columns?: 2 | 3 | 4;
  showFeedback?: boolean;
}

export function ChoiceGrid({
  choices,
  onSelect,
  selectedId,
  correctId,
  columns = 3,
  showFeedback = false,
}: ChoiceGridProps) {
  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-4',
  };

  return (
    <div className={`grid ${gridCols[columns]} gap-3 w-full max-w-lg mx-auto`}>
      {choices.map((choice) => {
        let bgClass = 'bg-white hover:bg-cloud border-cloud';
        if (showFeedback && selectedId === choice.id) {
          bgClass =
            choice.id === correctId
              ? 'bg-grass/20 border-grass ring-2 ring-grass'
              : 'bg-coral/20 border-coral ring-2 ring-coral animate-shake';
        } else if (showFeedback && choice.id === correctId) {
          bgClass = 'bg-grass/20 border-grass ring-2 ring-grass';
        }

        return (
          <button
            key={choice.id}
            onClick={() => !choice.disabled && onSelect(choice.id)}
            disabled={choice.disabled}
            className={`
              ${bgClass}
              border-2 rounded-game p-3
              flex items-center justify-center
              transition-all active:scale-95
              min-h-touch cursor-pointer
              ${choice.disabled ? 'opacity-40 cursor-not-allowed' : ''}
            `}
          >
            {choice.content}
          </button>
        );
      })}
    </div>
  );
}
