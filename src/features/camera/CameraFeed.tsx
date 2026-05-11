import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  Loader2,
  RefreshCw,
  Aperture,
  AlertTriangle,
} from 'lucide-react';
import { Panel } from '@/components/shared/Panel';
import { Button } from '@/components/shared/Button';
import { StatusDot } from '@/components/shared/StatusDot';
import { useWebRTC } from './useWebRTC';
import { useConnectionStore } from '@/store/connectionStore';
import { useCameraStore } from '@/store/cameraStore';
import { captureVideoFrame } from '@/lib/webrtc';
import { db } from '@/lib/db';
import { cn } from '@/lib/utils';

export const CameraFeed = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [enabled, setEnabled] = useState(true);
  const [capturing, setCapturing] = useState(false);
  const [capturedFlash, setCapturedFlash] = useState(false);

  const conn = useConnectionStore();
  const denoise = useCameraStore((s) => s.denoise);
  const streamName = useCameraStore((s) => s.streamName);
  const streamUrl = useCameraStore((s) => s.streamUrl);

  const { restart } = useWebRTC({ videoRef, enabled });

  useEffect(() => {
    const handler = () => {
      void restart();
    };
    window.addEventListener('pi-vision:restart-stream', handler);
    return () => window.removeEventListener('pi-vision:restart-stream', handler);
  }, [restart]);

  const handleSnapshot = async () => {
    const el = videoRef.current;
    if (!el || conn.state !== 'connected') return;
    setCapturing(true);
    try {
      const blob = await captureVideoFrame(el);
      await db.snapshots.add({
        capturedAt: Date.now(),
        width: el.videoWidth,
        height: el.videoHeight,
        label: `${streamName}-${new Date().toISOString().replace(/[:.]/g, '-')}`,
        blob,
      });
      setCapturedFlash(true);
      setTimeout(() => setCapturedFlash(false), 240);
    } catch (e) {
      console.warn('snapshot failed', e);
    } finally {
      setCapturing(false);
    }
  };

  const isLoading =
    conn.state === 'connecting' || conn.state === 'reconnecting';
  const isError = conn.state === 'error';
  const isLive = conn.state === 'connected';

  return (
    <Panel
      title="Live Feed"
      subtitle={`${streamUrl}/${streamName}`}
      actions={
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setEnabled((e) => !e)}
            aria-label={enabled ? 'Stop stream' : 'Start stream'}
          >
            {enabled ? (
              <>
                <CameraOff className="h-3 w-3" /> Stop
              </>
            ) : (
              <>
                <Camera className="h-3 w-3" /> Start
              </>
            )}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => void restart()}
            disabled={!enabled}
            aria-label="Restart stream"
          >
            <RefreshCw className={cn('h-3 w-3', isLoading && 'animate-spin')} />
            Restart
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={() => void handleSnapshot()}
            disabled={!isLive || capturing}
          >
            <Aperture className="h-3 w-3" />
            Capture
          </Button>
        </div>
      }
      className="min-h-[320px]"
      bodyClassName="relative"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-black grid-bg">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={cn(
            'h-full w-full object-contain transition-opacity duration-300',
            isLive ? 'opacity-100' : 'opacity-30',
            denoise && 'contrast-[1.05] saturate-[0.92]',
          )}
        />

        {/* Scanline accent */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden mix-blend-overlay">
          <div className="absolute inset-x-0 h-px bg-white/[0.06] animate-scan" />
        </div>

        {/* Corner brackets */}
        <CornerBrackets />

        {/* Overlay states */}
        {!enabled && (
          <Overlay
            tone="muted"
            label="Idle"
            description="Stream disabled. Press start to connect."
          />
        )}
        {enabled && isLoading && (
          <Overlay
            tone="info"
            label={conn.state === 'reconnecting' ? 'Reconnecting' : 'Negotiating'}
            description={`Establishing WHEP session · attempt ${conn.retryCount + 1}`}
            icon={<Loader2 className="h-4 w-4 animate-spin" />}
          />
        )}
        {enabled && isError && (
          <Overlay
            tone="error"
            label="Stream offline"
            description={conn.lastError ?? 'Unable to reach signaling server.'}
            icon={<AlertTriangle className="h-4 w-4" />}
            action={
              <Button size="sm" onClick={() => void restart()}>
                <RefreshCw className="h-3 w-3" /> Retry
              </Button>
            }
          />
        )}

        {/* HUD */}
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-sm bg-black/50 px-2 py-1 hairline">
          <StatusDot state={conn.state} />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-200">
            {isLive ? 'LIVE' : conn.state}
          </span>
        </div>
        <div className="absolute right-3 top-3 rounded-sm bg-black/50 px-2 py-1 hairline">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-300">
            {videoRef.current?.videoWidth || 0}×{videoRef.current?.videoHeight || 0}
          </span>
        </div>

        {capturedFlash && (
          <div className="pointer-events-none absolute inset-0 bg-white/10" />
        )}
      </div>
    </Panel>
  );
};

const CornerBrackets = () => (
  <div className="pointer-events-none absolute inset-3">
    {[
      'left-0 top-0 border-l border-t',
      'right-0 top-0 border-r border-t',
      'left-0 bottom-0 border-l border-b',
      'right-0 bottom-0 border-r border-b',
    ].map((pos) => (
      <span
        key={pos}
        className={cn('absolute h-3 w-3 border-zinc-400/40', pos)}
      />
    ))}
  </div>
);

interface OverlayProps {
  tone: 'info' | 'error' | 'muted';
  label: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

const TONE_BG: Record<OverlayProps['tone'], string> = {
  info: 'bg-black/60',
  error: 'bg-red-950/40',
  muted: 'bg-black/60',
};

const Overlay = ({ tone, label, description, icon, action }: OverlayProps) => (
  <div
    className={cn(
      'absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center backdrop-blur-sm',
      TONE_BG[tone],
    )}
  >
    {icon && <div className="text-zinc-200">{icon}</div>}
    <span className="font-mono text-xs uppercase tracking-[0.22em] text-zinc-100">
      {label}
    </span>
    {description && (
      <span className="max-w-md font-mono text-[11px] text-zinc-400">
        {description}
      </span>
    )}
    {action && <div className="pt-1">{action}</div>}
  </div>
);
