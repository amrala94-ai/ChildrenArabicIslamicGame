interface ProgressBarProps {
  value: number; // 0-1
  color?: string;
  height?: number;
  showLabel?: boolean;
}

export function ProgressBar({
  value,
  color = 'var(--color-grass)',
  height = 8,
  showLabel = false,
}: ProgressBarProps) {
  const percent = Math.round(Math.min(value, 1) * 100);

  return (
    <div className="w-full">
      <div
        className="w-full bg-cloud rounded-full overflow-hidden"
        style={{ height }}
      >
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percent}%`, backgroundColor: color }}
        />
      </div>
      {showLabel && (
        <span className="text-xs text-ink/50 mt-1 block">{percent}%</span>
      )}
    </div>
  );
}
