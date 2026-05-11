import { Panel } from '@/components/shared/Panel';
import { Button } from '@/components/shared/Button';
import { useCameraStore } from '@/store/cameraStore';

export const CameraSettings = () => {
  const {
    streamUrl,
    streamName,
    denoise,
    autoReconnect,
    maxRetries,
    setStreamUrl,
    setStreamName,
    toggleDenoise,
    toggleAutoReconnect,
    setMaxRetries,
    reset,
  } = useCameraStore();

  return (
    <Panel
      title="Stream Configuration"
      subtitle="MediaMTX · WHEP endpoint"
      actions={
        <Button size="sm" variant="ghost" onClick={reset}>
          Reset
        </Button>
      }
      bodyClassName="p-4 space-y-4"
    >
      <Field label="Base URL">
        <input
          value={streamUrl}
          onChange={(e) => setStreamUrl(e.target.value)}
          spellCheck={false}
          className="w-full rounded-sm bg-ink-800/60 px-2.5 py-1.5 font-mono text-xs text-zinc-200 outline-none hairline focus:border-zinc-500"
          placeholder="http://pi55.local:8889"
        />
      </Field>
      <Field label="Stream Name">
        <input
          value={streamName}
          onChange={(e) => setStreamName(e.target.value)}
          spellCheck={false}
          className="w-full rounded-sm bg-ink-800/60 px-2.5 py-1.5 font-mono text-xs text-zinc-200 outline-none hairline focus:border-zinc-500"
          placeholder="cam"
        />
      </Field>
      <Field label="Max Retries">
        <input
          type="number"
          min={0}
          max={64}
          value={maxRetries}
          onChange={(e) => setMaxRetries(Number(e.target.value))}
          className="w-24 rounded-sm bg-ink-800/60 px-2.5 py-1.5 font-mono text-xs text-zinc-200 outline-none hairline focus:border-zinc-500"
        />
      </Field>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Toggle
          label="Auto-reconnect"
          enabled={autoReconnect}
          onToggle={toggleAutoReconnect}
        />
        <Toggle label="Denoise (visual)" enabled={denoise} onToggle={toggleDenoise} />
      </div>

      <p className="font-mono text-[10px] text-zinc-500">
        Resolves to:{' '}
        <span className="text-zinc-300">
          {streamUrl.replace(/\/+$/, '')}/{streamName}/whep
        </span>
      </p>
    </Panel>
  );
};

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="flex flex-col gap-1.5">
    <span className="label">{label}</span>
    {children}
  </label>
);

const Toggle = ({
  label,
  enabled,
  onToggle,
}: {
  label: string;
  enabled: boolean;
  onToggle: () => void;
}) => (
  <button
    type="button"
    onClick={onToggle}
    className="flex items-center justify-between gap-3 rounded-sm hairline bg-ink-800/40 px-3 py-2 text-left transition-colors hover:bg-ink-800/80"
    aria-pressed={enabled}
  >
    <span className="font-mono text-xs text-zinc-300">{label}</span>
    <span
      className={`relative h-4 w-7 rounded-full transition-colors ${
        enabled ? 'bg-zinc-200' : 'bg-zinc-700'
      }`}
    >
      <span
        className={`absolute top-0.5 h-3 w-3 rounded-full bg-ink-900 transition-all ${
          enabled ? 'left-3.5' : 'left-0.5'
        }`}
      />
    </span>
  </button>
);
