export type ConnectionState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'error'
  | 'disconnected';

export interface ConnectionInfo {
  state: ConnectionState;
  lastConnectedAt: number | null;
  lastError: string | null;
  retryCount: number;
}

export interface CameraSettings {
  streamUrl: string;
  streamName: string;
  denoise: boolean;
  autoReconnect: boolean;
  maxRetries: number;
}

export interface Snapshot {
  id?: number;
  capturedAt: number;
  width: number;
  height: number;
  label: string;
  blob: Blob;
}

export interface SystemMetric {
  t: number;
  cpu: number;
  temp: number;
  ram: number;
}

export type CommandStatus = 'queued' | 'running' | 'ok' | 'error';

export interface CommandLogEntry {
  id: string;
  ts: number;
  cmd: string;
  status: CommandStatus;
  output?: string;
}

export interface CommandDefinition {
  id: string;
  label: string;
  description: string;
  destructive?: boolean;
}
