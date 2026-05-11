import Dexie, { type EntityTable } from 'dexie';
import type { Snapshot } from '@/types';

class PiVisionDB extends Dexie {
  snapshots!: EntityTable<Snapshot, 'id'>;

  constructor() {
    super('pi-vision');
    this.version(1).stores({
      snapshots: '++id, capturedAt, label',
    });
  }
}

export const db = new PiVisionDB();
