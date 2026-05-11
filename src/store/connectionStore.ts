import { create } from 'zustand';
import type { ConnectionInfo, ConnectionState } from '@/types';

interface ConnectionStore extends ConnectionInfo {
  setState: (state: ConnectionState, error?: string | null) => void;
  bumpRetry: () => void;
  reset: () => void;
}

const initial: ConnectionInfo = {
  state: 'idle',
  lastConnectedAt: null,
  lastError: null,
  retryCount: 0,
};

export const useConnectionStore = create<ConnectionStore>((set) => ({
  ...initial,
  setState: (state, error = null) =>
    set((prev) => ({
      state,
      lastError: state === 'error' ? error ?? prev.lastError : null,
      lastConnectedAt: state === 'connected' ? Date.now() : prev.lastConnectedAt,
      retryCount: state === 'connected' ? 0 : prev.retryCount,
    })),
  bumpRetry: () => set((prev) => ({ retryCount: prev.retryCount + 1 })),
  reset: () => set(initial),
}));
