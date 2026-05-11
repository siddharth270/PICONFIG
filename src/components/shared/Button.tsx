import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'default' | 'ghost' | 'danger' | 'primary';
type Size = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const VARIANTS: Record<Variant, string> = {
  default:
    'hairline bg-ink-800/80 text-zinc-200 hover:bg-ink-700 hover:text-white disabled:opacity-40',
  ghost:
    'border border-transparent text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] disabled:opacity-40',
  primary:
    'hairline bg-zinc-100 text-ink-950 hover:bg-white disabled:opacity-40',
  danger:
    'hairline bg-red-950/40 text-red-300 hover:bg-red-900/40 hover:text-red-100 border-red-900/40 disabled:opacity-40',
};

const SIZES: Record<Size, string> = {
  sm: 'h-7 px-2.5 text-[11px]',
  md: 'h-9 px-3.5 text-xs',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'default', size = 'md', className, ...rest }, ref) => (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-sm font-mono uppercase tracking-[0.16em] transition-colors disabled:cursor-not-allowed',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    />
  ),
);

Button.displayName = 'Button';
