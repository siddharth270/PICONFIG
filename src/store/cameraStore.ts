import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CameraSettings } from '@/types';

const DEFAULT_URL = import.meta.env.VITE_MEDIAMTX_URL ?? 'http://pi55.local:8889';
const DEFAULT_STREAM = import.meta.env.VITE_STREAM_NAME ?? 'cam';

interface CameraStore extends CameraSettings {
  setStreamUrl: (url: string) => void;
  setStreamName: (name: string) => void;
  toggleDenoise: () => void;
  toggleAutoReconnect: () => void;
  setMaxRetries: (n: number) => void;
  reset: () => void;
}

const defaults: CameraSettings = {
  streamUrl: DEFAULT_URL,
  streamName: DEFAULT_STREAM,
  denoise: false,
  autoReconnect: true,
  maxRetries: 8,
};

export const useCameraStore = create<CameraStore>()(
  persist(
    (set) => ({
      ...defaults,
      setStreamUrl: (streamUrl) => set({ streamUrl }),
      setStreamName: (streamName) => set({ streamName }),
      toggleDenoise: () => set((s) => ({ denoise: !s.denoise })),
      toggleAutoReconnect: () => set((s) => ({ autoReconnect: !s.autoReconnect })),
      setMaxRetries: (maxRetries) => set({ maxRetries: Math.max(0, maxRetries) }),
      reset: () => set(defaults),
    }),
    { name: 'pi-vision:camera' },
  ),
);
