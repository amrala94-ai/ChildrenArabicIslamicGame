interface ArabicLetterProps {
  letter: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'game';
  color?: string;
  highlighted?: boolean;
  as?: 'span' | 'div';
  className?: string;
}

const sizeClasses: Record<string, string> = {
  sm: 'text-xl',
  md: 'text-3xl',
  lg: 'text-5xl',
  xl: 'text-7xl',
  game: 'text-6xl',
};

export function ArabicLetter({
  letter,
  size = 'game',
  color,
  highlighted = false,
  as: Tag = 'span',
  className = '',
}: ArabicLetterProps) {
  return (
    <Tag
      className={`
        inline-flex items-center justify-center font-extrabold
        ${sizeClasses[size]}
        ${highlighted ? 'text-coral scale-110' : 'text-ink'}
        select-none pointer-events-none p-2 min-w-[48px] min-h-[48px]
        ${className}
      `}
      style={color ? { color } : undefined}
      aria-label={`حرف ${letter}`}
    >
      {letter}
    </Tag>
  );
}
