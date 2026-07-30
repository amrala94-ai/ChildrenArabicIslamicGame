import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const variantClasses: Record<string, string> = {
  primary: 'bg-honey text-white hover:brightness-110',
  secondary: 'bg-sky text-ink hover:brightness-110',
  success: 'bg-grass text-white hover:brightness-110',
  danger: 'bg-coral text-white hover:brightness-110',
  ghost: 'bg-cloud text-ink hover:bg-gray-200',
};

const sizeClasses: Record<string, string> = {
  sm: 'px-3 py-2 text-sm rounded-lg min-h-[44px]',
  md: 'px-5 py-3 text-base rounded-button min-h-touch',
  lg: 'px-8 py-4 text-lg rounded-button min-h-touch-lg',
};

export function Button({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`
        inline-flex items-center justify-center gap-2 font-bold
        transition-all active:scale-95
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
