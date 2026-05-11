import { useState } from 'react';
import { Sidebar, type ViewKey } from '@/components/shared/Sidebar';
import { TopBar } from '@/components/shared/TopBar';
import { Dashboard } from '@/features/dashboard/Dashboard';
import { SnapshotGallery } from '@/features/gallery/SnapshotGallery';
import { CommandConsole } from '@/features/console/CommandConsole';
import { CameraSettings } from '@/features/camera/CameraSettings';

const TITLES: Record<ViewKey, string> = {
  dashboard: 'Overview',
  gallery: 'Snapshots',
  console: 'Console',
  settings: 'Settings',
};

const App = () => {
  const [view, setView] = useState<ViewKey>('dashboard');

  return (
    <div className="flex min-h-screen bg-ink-950 text-zinc-200">
      <Sidebar active={view} onChange={setView} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title={TITLES[view]} />
        <main className="scrollbar-thin flex-1 overflow-y-auto p-4 md:p-6">
          {view === 'dashboard' && <Dashboard />}
          {view === 'gallery' && <SnapshotGallery />}
          {view === 'console' && (
            <div className="mx-auto max-w-3xl">
              <CommandConsole />
            </div>
          )}
          {view === 'settings' && (
            <div className="mx-auto max-w-2xl">
              <CameraSettings />
            </div>
          )}
        </main>
        <footer className="hairline-t flex items-center justify-between gap-3 px-4 py-2 text-zinc-600 md:px-6">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
            pi-vision · edge build
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
            © {new Date().getFullYear()}
          </span>
        </footer>
      </div>
    </div>
  );
};

export default App;
