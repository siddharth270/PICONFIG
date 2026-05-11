import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { db } from '@/lib/db';
import type { Snapshot } from '@/types';

export interface SnapshotWithUrl extends Snapshot {
  url: string;
}

export const useSnapshots = () => {
  const snapshots = useLiveQuery(
    () => db.snapshots.orderBy('capturedAt').reverse().toArray(),
    [],
  );
  const [withUrls, setWithUrls] = useState<SnapshotWithUrl[]>([]);

  useEffect(() => {
    if (!snapshots) {
      setWithUrls([]);
      return;
    }
    const urls = snapshots.map((s) => URL.createObjectURL(s.blob));
    const merged: SnapshotWithUrl[] = snapshots.map((s, i) => ({
      ...s,
      url: urls[i]!,
    }));
    setWithUrls(merged);
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [snapshots]);

  return {
    snapshots: withUrls,
    loading: snapshots === undefined,
    count: snapshots?.length ?? 0,
  };
};

export const deleteSnapshot = (id: number): Promise<void> =>
  db.snapshots.delete(id).then(() => undefined);

export const clearSnapshots = (): Promise<void> =>
  db.snapshots.clear().then(() => undefined);

export const downloadSnapshot = (snap: SnapshotWithUrl): void => {
  const a = document.createElement('a');
  a.href = snap.url;
  a.download = `${snap.label}.jpg`;
  document.body.appendChild(a);
  a.click();
  a.remove();
};
