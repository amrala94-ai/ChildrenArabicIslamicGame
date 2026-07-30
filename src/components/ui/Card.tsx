import type { ReactNode, HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hoverable?: boolean;
  color?: string;
}

export function Card({ children, hoverable = false, color, className = '', ...props }: CardProps) {
  return (
    <div
      className={`
        bg-white rounded-card p-4 shadow-sm border border-cloud/50
        ${hoverable ? 'hover:shadow-md hover:-translate-y-1 cursor-pointer transition-all' : ''}
        ${className}
      `}
      style={color ? { backgroundColor: color } : undefined}
      {...props}
    >
      {children}
    </div>
  );
}
