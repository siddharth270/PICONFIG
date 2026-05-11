import { cn } from '@/lib/utils';
import type { ConnectionState } from '@/types';

interface StatusDotProps {
  state: ConnectionState;
  className?: string;
}

const COLORS: Record<ConnectionState, string> = {
  idle: 'bg-zinc-600',
  connecting: 'bg-amber-400 animate-pulseDot',
  reconnecting: 'bg-amber-400 animate-pulseDot',
  connected: 'bg-emerald-400',
  error: 'bg-red-500',
  disconnected: 'bg-zinc-500',
};

export const StatusDot = ({ state, className }: StatusDotProps) => (
  <span
    aria-label={`status: ${state}`}
    className={cn(
      'inline-block h-1.5 w-1.5 rounded-full',
      COLORS[state],
      className,
    )}
  />
);
