import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) => (
  <div
    className={cn(
      'flex flex-col items-center justify-center gap-3 px-6 py-12 text-center',
      className,
    )}
  >
    <div className="grid h-10 w-10 place-items-center rounded-sm hairline bg-white/[0.02]">
      <Icon className="h-4 w-4 text-zinc-500" strokeWidth={1.5} />
    </div>
    <div className="flex flex-col gap-1">
      <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-300">
        {title}
      </span>
      {description && (
        <span className="font-mono text-[11px] text-zinc-500">{description}</span>
      )}
    </div>
    {action}
  </div>
);
