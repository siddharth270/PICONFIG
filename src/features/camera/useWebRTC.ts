import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { startWhepSession, type WhepSession } from '@/lib/webrtc';
import { useCameraStore } from '@/store/cameraStore';
import { useConnectionStore } from '@/store/connectionStore';
import { clamp, sleep } from '@/lib/utils';

interface UseWebRTCOptions {
  videoRef: RefObject<HTMLVideoElement | null>;
  enabled: boolean;
}

const BASE_BACKOFF_MS = 1000;
const MAX_BACKOFF_MS = 15000;

const backoffFor = (attempt: number): number =>
  clamp(BASE_BACKOFF_MS * 2 ** attempt, BASE_BACKOFF_MS, MAX_BACKOFF_MS);

export const useWebRTC = ({ videoRef, enabled }: UseWebRTCOptions) => {
  const streamUrl = useCameraStore((s) => s.streamUrl);
  const streamName = useCameraStore((s) => s.streamName);
  const autoReconnect = useCameraStore((s) => s.autoReconnect);
  const maxRetries = useCameraStore((s) => s.maxRetries);

  const setState = useConnectionStore((s) => s.setState);
  const bumpRetry = useConnectionStore((s) => s.bumpRetry);

  const sessionRef = useRef<WhepSession | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const cancelledRef = useRef(false);
  const attemptRef = useRef(0);

  const teardown = useCallback(async () => {
    cancelledRef.current = true;
    abortRef.current?.abort();
    abortRef.current = null;
    const s = sessionRef.current;
    sessionRef.current = null;
    if (s) {
      await s.close().catch(() => undefined);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [videoRef]);

  const connect = useCallback(async () => {
    cancelledRef.current = false;
    attemptRef.current = 0;

    while (!cancelledRef.current) {
      const attempt = attemptRef.current;
      const isRetry = attempt > 0;
      setState(isRetry ? 'reconnecting' : 'connecting');
      if (isRetry) bumpRetry();

      const ac = new AbortController();
      abortRef.current = ac;

      try {
        const session = await startWhepSession({
          baseUrl: streamUrl,
          streamName,
          signal: ac.signal,
          onTrack: (stream) => {
            const el = videoRef.current;
            if (!el) return;
            if (el.srcObject !== stream) el.srcObject = stream;
            el.play().catch(() => undefined);
          },
          onConnectionStateChange: (s) => {
            if (cancelledRef.current) return;
            if (s === 'connected') {
              setState('connected');
              attemptRef.current = 0;
            } else if (s === 'failed' || s === 'disconnected' || s === 'closed') {
              if (sessionRef.current) {
                // Trigger retry loop
                sessionRef.current.close().catch(() => undefined);
                sessionRef.current = null;
              }
              setState(autoReconnect ? 'reconnecting' : 'disconnected');
              if (autoReconnect && !cancelledRef.current) {
                attemptRef.current += 1;
                // The outer while-loop will pick up after a wait; we abort the inner await.
                ac.abort();
              }
            }
          },
        });

        sessionRef.current = session;

        // Wait until either teardown or a state change forces a reconnect.
        await new Promise<void>((resolve) => {
          const onAbort = () => {
            ac.signal.removeEventListener('abort', onAbort);
            resolve();
          };
          ac.signal.addEventListener('abort', onAbort);
        });

        // If we exited because teardown was called, stop. Otherwise loop to reconnect.
        if (cancelledRef.current) return;
      } catch (err) {
        if (cancelledRef.current) return;
        const message = err instanceof Error ? err.message : 'Unknown error';
        setState('error', message);
        attemptRef.current += 1;
      }

      if (cancelledRef.current) return;
      if (!autoReconnect) {
        setState('disconnected');
        return;
      }
      if (attemptRef.current > maxRetries) {
        setState('error', `Exceeded max retries (${maxRetries})`);
        return;
      }
      await sleep(backoffFor(attemptRef.current - 1));
    }
  }, [
    autoReconnect,
    bumpRetry,
    maxRetries,
    setState,
    streamName,
    streamUrl,
    videoRef,
  ]);

  useEffect(() => {
    if (!enabled) {
      void teardown();
      setState('idle');
      return;
    }
    void connect();
    return () => {
      void teardown();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, streamUrl, streamName]);

  const restart = useCallback(async () => {
    await teardown();
    if (enabled) await connect();
  }, [connect, enabled, teardown]);

  return { restart };
};
