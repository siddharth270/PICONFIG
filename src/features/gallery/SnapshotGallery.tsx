import { useState } from 'react';
import { Download, Images, Trash2, X } from 'lucide-react';
import { Panel } from '@/components/shared/Panel';
import { Button } from '@/components/shared/Button';
import { EmptyState } from '@/components/shared/EmptyState';
import {
  clearSnapshots,
  deleteSnapshot,
  downloadSnapshot,
  useSnapshots,
  type SnapshotWithUrl,
} from './useSnapshots';
import { formatRelative } from '@/lib/utils';

export const SnapshotGallery = () => {
  const { snapshots, count, loading } = useSnapshots();
  const [active, setActive] = useState<SnapshotWithUrl | null>(null);

  return (
    <Panel
      title="Snapshot Gallery"
      subtitle={loading ? 'loading…' : `${count} frame${count === 1 ? '' : 's'} · IndexedDB`}
      actions={
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            if (count === 0) return;
            if (confirm('Clear all snapshots? This cannot be undone.')) {
              void clearSnapshots();
            }
          }}
          disabled={count === 0}
        >
          <Trash2 className="h-3 w-3" /> Clear
        </Button>
      }
      bodyClassName="p-3"
    >
      {count === 0 ? (
        <EmptyState
          icon={Images}
          title="No captures yet"
          description="Press 'Capture' on the live feed to save a frame here."
        />
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {snapshots.map((snap) => (
            <GalleryItem
              key={snap.id}
              snapshot={snap}
              onOpen={() => setActive(snap)}
            />
          ))}
        </div>
      )}

      {active && (
        <Lightbox snapshot={active} onClose={() => setActive(null)} />
      )}
    </Panel>
  );
};

interface GalleryItemProps {
  snapshot: SnapshotWithUrl;
  onOpen: () => void;
}

const GalleryItem = ({ snapshot, onOpen }: GalleryItemProps) => (
  <figure className="group relative overflow-hidden rounded-sm hairline bg-black">
    <button
      type="button"
      onClick={onOpen}
      className="block aspect-video w-full"
      aria-label={`Open snapshot ${snapshot.label}`}
    >
      <img
        src={snapshot.url}
        alt={snapshot.label}
        loading="lazy"
        className="h-full w-full object-cover transition-transform group-hover:scale-[1.02]"
      />
    </button>
    <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/85 to-transparent px-2 py-1.5">
      <span className="font-mono text-[10px] text-zinc-300">
        {formatRelative(snapshot.capturedAt)}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            downloadSnapshot(snapshot);
          }}
          className="rounded-sm p-1 text-zinc-300 hover:bg-white/10 hover:text-white"
          aria-label="Download snapshot"
        >
          <Download className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (snapshot.id !== undefined) void deleteSnapshot(snapshot.id);
          }}
          className="rounded-sm p-1 text-zinc-300 hover:bg-red-500/30 hover:text-red-100"
          aria-label="Delete snapshot"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </figcaption>
  </figure>
);

interface LightboxProps {
  snapshot: SnapshotWithUrl;
  onClose: () => void;
}

const Lightbox = ({ snapshot, onClose }: LightboxProps) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur"
    onClick={onClose}
    role="dialog"
    aria-modal="true"
  >
    <div
      className="relative max-h-full max-w-5xl overflow-hidden rounded-sm hairline bg-ink-900"
      onClick={(e) => e.stopPropagation()}
    >
      <img
        src={snapshot.url}
        alt={snapshot.label}
        className="max-h-[80vh] w-auto object-contain"
      />
      <div className="hairline-t flex items-center justify-between gap-3 px-4 py-2">
        <div className="flex flex-col">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
            {new Date(snapshot.capturedAt).toLocaleString()}
          </span>
          <span className="font-mono text-xs text-zinc-200">
            {snapshot.label} · {snapshot.width}×{snapshot.height}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => downloadSnapshot(snapshot)}
          >
            <Download className="h-3 w-3" /> Download
          </Button>
          <Button size="sm" variant="ghost" onClick={onClose}>
            <X className="h-3 w-3" /> Close
          </Button>
        </div>
      </div>
    </div>
  </div>
);
