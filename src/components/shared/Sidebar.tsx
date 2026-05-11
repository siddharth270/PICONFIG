import { useEffect } from 'react';
import {
  Activity,
  Camera,
  Images,
  Terminal,
  Settings,
  X,
  Aperture,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store/uiStore';
import { useConnectionStore } from '@/store/connectionStore';
import { StatusDot } from './StatusDot';

export type ViewKey = 'dashboard' | 'gallery' | 'console' | 'settings';

interface SidebarProps {
  active: ViewKey;
  onChange: (next: ViewKey) => void;
}

interface NavItem {
  key: ViewKey;
  label: string;
  hint: string;
  icon: typeof Camera;
}

const NAV: readonly NavItem[] = [
  { key: 'dashboard', label: 'Overview', hint: '01', icon: Activity },
  { key: 'gallery', label: 'Snapshots', hint: '02', icon: Images },
  { key: 'console', label: 'Console', hint: '03', icon: Terminal },
  { key: 'settings', label: 'Settings', hint: '04', icon: Settings },
];

export const Sidebar = ({ active, onChange }: SidebarProps) => {
  const open = useUIStore((s) => s.sidebarOpen);
  const setOpen = useUIStore((s) => s.setSidebarOpen);
  const state = useConnectionStore((s) => s.state);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setOpen]);

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden"
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-ink-900/95 backdrop-blur hairline-r transition-transform duration-200 md:static md:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-14 items-center justify-between px-4 hairline-b">
          <div className="flex items-center gap-2.5">
            <div className="grid h-7 w-7 place-items-center rounded-sm bg-zinc-100 text-ink-950">
              <Aperture className="h-3.5 w-3.5" strokeWidth={2.25} />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-zinc-200">
                Pi · Vision
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.28em] text-zinc-500">
                v0.1 · Edge
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="md:hidden text-zinc-400 hover:text-zinc-100"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 px-2 py-4">
          <div className="label px-2 pb-2">Modules</div>
          <ul className="flex flex-col gap-0.5">
            {NAV.map(({ key, label, hint, icon: Icon }) => {
              const isActive = key === active;
              return (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(key);
                      setOpen(false);
                    }}
                    className={cn(
                      'group flex w-full items-center gap-3 rounded-sm px-2.5 py-2 text-left font-mono text-xs transition-colors',
                      isActive
                        ? 'bg-white/[0.05] text-zinc-50'
                        : 'text-zinc-400 hover:bg-white/[0.03] hover:text-zinc-200',
                    )}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon
                      className={cn(
                        'h-3.5 w-3.5 shrink-0',
                        isActive ? 'text-zinc-100' : 'text-zinc-500 group-hover:text-zinc-300',
                      )}
                      strokeWidth={1.75}
                    />
                    <span className="flex-1 truncate">{label}</span>
                    <span className="font-mono text-[10px] text-zinc-600">{hint}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hairline-t px-4 py-3">
          <div className="flex items-center justify-between">
            <span className="label">Stream</span>
            <div className="flex items-center gap-1.5">
              <StatusDot state={state} />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                {state}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
