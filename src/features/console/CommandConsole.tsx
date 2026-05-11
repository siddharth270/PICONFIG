import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronRight, Send, Terminal, Trash2 } from 'lucide-react';
import { Panel } from '@/components/shared/Panel';
import { Button } from '@/components/shared/Button';
import { COMMAND_REGISTRY, commandById } from './commandRegistry';
import { useCameraStore } from '@/store/cameraStore';
import { cn, formatTime, sleep, uid } from '@/lib/utils';
import type { CommandLogEntry } from '@/types';

const MAX_LOG = 200;

export const CommandConsole = () => {
  const [input, setInput] = useState('');
  const [log, setLog] = useState<CommandLogEntry[]>([
    {
      id: uid(),
      ts: Date.now(),
      cmd: 'system.boot',
      status: 'ok',
      output: 'Console ready · type `help` or pick a quick action.',
    },
  ]);
  const toggleDenoise = useCameraStore((s) => s.toggleDenoise);
  const logRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = logRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [log]);

  const append = useCallback((entry: CommandLogEntry) => {
    setLog((prev) => {
      const next = [...prev, entry];
      return next.length > MAX_LOG ? next.slice(-MAX_LOG) : next;
    });
  }, []);

  const update = useCallback(
    (id: string, patch: Partial<CommandLogEntry>) => {
      setLog((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
    },
    [],
  );

  const run = useCallback(
    async (raw: string) => {
      const cmd = raw.trim();
      if (!cmd) return;
      const id = uid();
      const entry: CommandLogEntry = {
        id,
        ts: Date.now(),
        cmd,
        status: 'running',
      };
      append(entry);

      if (cmd === 'help' || cmd === '?') {
        update(id, {
          status: 'ok',
          output:
            'Available:\n' +
            COMMAND_REGISTRY.map(
              (c) => `  ${c.id.padEnd(28)} ${c.label}`,
            ).join('\n') +
            '\n  clear                        Clear console',
        });
        return;
      }
      if (cmd === 'clear') {
        setLog([]);
        return;
      }

      const def = commandById(cmd);
      if (!def) {
        update(id, {
          status: 'error',
          output: `Unknown command: ${cmd}. Try \`help\`.`,
        });
        return;
      }

      // Simulated execution — replace each branch with a real fetch to the Pi.
      await sleep(280 + Math.random() * 420);

      switch (def.id) {
        case 'camera.toggle-denoise':
          toggleDenoise();
          update(id, { status: 'ok', output: 'denoise filter toggled.' });
          break;
        case 'stream.restart':
          window.dispatchEvent(new CustomEvent('pi-vision:restart-stream'));
          update(id, {
            status: 'ok',
            output: 'restart signal dispatched to stream.',
          });
          break;
        case 'system.snapshot-state':
          update(id, {
            status: 'ok',
            output: `cpu=${(20 + Math.random() * 40).toFixed(1)}%  temp=${(48 + Math.random() * 8).toFixed(1)}C  ram=${(40 + Math.random() * 20).toFixed(1)}%`,
          });
          break;
        case 'system.reboot':
          update(id, {
            status: 'error',
            output: 'reboot blocked: requires authenticated Pi backend.',
          });
          break;
        default:
          update(id, { status: 'ok', output: 'command acknowledged.' });
      }
    },
    [append, toggleDenoise, update],
  );

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void run(input);
    setInput('');
  };

  return (
    <Panel
      title="Command Console"
      subtitle="mock · pi-vision-rpc"
      actions={
        <Button size="sm" variant="ghost" onClick={() => setLog([])}>
          <Trash2 className="h-3 w-3" /> Clear
        </Button>
      }
      bodyClassName="flex flex-col"
    >
      <div className="hairline-b px-3 py-2">
        <div className="flex flex-wrap gap-1.5">
          {COMMAND_REGISTRY.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => void run(c.id)}
              title={c.description}
              className={cn(
                'rounded-sm hairline px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors',
                c.destructive
                  ? 'text-red-300 hover:bg-red-950/40'
                  : 'text-zinc-300 hover:bg-white/[0.05]',
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={logRef}
        className="scrollbar-thin max-h-[320px] min-h-[200px] flex-1 overflow-y-auto px-3 py-2 font-mono text-[11px] leading-relaxed text-zinc-300"
      >
        {log.length === 0 ? (
          <div className="flex h-full items-center justify-center text-zinc-600">
            <Terminal className="mr-2 h-3.5 w-3.5" />
            <span>console cleared</span>
          </div>
        ) : (
          log.map((entry) => <LogLine key={entry.id} entry={entry} />)
        )}
      </div>

      <form
        onSubmit={onSubmit}
        className="hairline-t flex items-center gap-2 px-3 py-2"
      >
        <ChevronRight className="h-3.5 w-3.5 text-zinc-500" />
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="enter command · try `help`"
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          className="flex-1 bg-transparent font-mono text-xs text-zinc-100 outline-none placeholder:text-zinc-600"
        />
        <Button
          type="submit"
          size="sm"
          variant="primary"
          disabled={!input.trim()}
        >
          <Send className="h-3 w-3" /> Run
        </Button>
      </form>
    </Panel>
  );
};

const STATUS_COLOR: Record<CommandLogEntry['status'], string> = {
  queued: 'text-zinc-500',
  running: 'text-amber-300',
  ok: 'text-emerald-300',
  error: 'text-red-300',
};

const LogLine = ({ entry }: { entry: CommandLogEntry }) => (
  <div className="py-0.5">
    <div className="flex items-baseline gap-2">
      <span className="text-zinc-600">{formatTime(entry.ts)}</span>
      <span className={cn(STATUS_COLOR[entry.status], 'uppercase')}>
        [{entry.status}]
      </span>
      <span className="text-zinc-200">{entry.cmd}</span>
    </div>
    {entry.output && (
      <pre className="ml-[88px] whitespace-pre-wrap text-zinc-400">
        {entry.output}
      </pre>
    )}
  </div>
);
