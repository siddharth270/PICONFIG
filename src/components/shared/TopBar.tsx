import { Menu, Wifi, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useUIStore } from '@/store/uiStore';
import { useConnectionStore } from '@/store/connectionStore';
import { StatusDot } from './StatusDot';
import { formatRelative } from '@/lib/utils';

interface TopBarProps {
  title: string;
  breadcrumb?: string;
}

export const TopBar = ({ title, breadcrumb = 'Pi · Vision' }: TopBarProps) => {
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const conn = useConnectionStore();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="hairline-b sticky top-0 z-20 flex h-14 items-center justify-between gap-3 bg-ink-950/80 px-4 backdrop-blur md:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleSidebar}
          className="grid h-8 w-8 place-items-center rounded-sm text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100 md:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="flex flex-col leading-tight">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
            {breadcrumb} / {title}
          </span>
          <h1 className="font-mono text-sm font-medium tracking-tight text-zinc-100">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <div className="hidden items-center gap-2 sm:flex">
          <StatusDot state={conn.state} />
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
            {conn.lastConnectedAt
              ? `up · ${formatRelative(conn.lastConnectedAt, now)}`
              : conn.state}
          </span>
        </div>
        <div className="hidden h-4 w-px bg-white/[0.06] sm:block" />
        <div className="hidden items-center gap-1.5 text-zinc-500 sm:flex">
          {conn.state === 'connected' ? (
            <Wifi className="h-3.5 w-3.5" strokeWidth={1.5} />
          ) : (
            <WifiOff className="h-3.5 w-3.5" strokeWidth={1.5} />
          )}
          <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
            retries · {conn.retryCount.toString().padStart(2, '0')}
          </span>
        </div>
      </div>
    </header>
  );
};
