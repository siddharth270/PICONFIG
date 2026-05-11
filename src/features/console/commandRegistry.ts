import type { CommandDefinition } from '@/types';

export const COMMAND_REGISTRY: readonly CommandDefinition[] = [
  {
    id: 'stream.restart',
    label: 'Restart Stream',
    description: 'Tears down the current WHEP session and reconnects.',
  },
  {
    id: 'camera.toggle-denoise',
    label: 'Toggle Denoise',
    description: 'Flips the post-processing denoise overlay on the live feed.',
  },
  {
    id: 'system.snapshot-state',
    label: 'Capture System State',
    description: 'Logs current CPU, temp, and memory readings to the console.',
  },
  {
    id: 'system.reboot',
    label: 'Reboot Pi',
    description: 'Sends a soft reboot signal to the Raspberry Pi 5 host.',
    destructive: true,
  },
];

export const commandById = (id: string): CommandDefinition | undefined =>
  COMMAND_REGISTRY.find((c) => c.id === id);
