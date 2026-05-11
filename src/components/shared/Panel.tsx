import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PanelProps {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export const Panel = ({
  title,
  subtitle,
  actions,
  children,
  className,
  bodyClassName,
}: PanelProps) => (
  <section className={cn('panel flex flex-col', className)}>
    {(title || actions) && (
      <header className="hairline-b flex items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex flex-col">
          {title && (
            <span className="label">
              {title}
            </span>
          )}
          {subtitle && (
            <span className="font-mono text-xs text-zinc-400">{subtitle}</span>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </header>
    )}
    <div className={cn('flex-1', bodyClassName)}>{children}</div>
  </section>
);
