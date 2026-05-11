import { CameraFeed } from '@/features/camera/CameraFeed';
import { SystemMonitor } from '@/features/system/SystemMonitor';
import { CommandConsole } from '@/features/console/CommandConsole';

export const Dashboard = () => (
  <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
    <div className="lg:col-span-2 flex flex-col gap-4">
      <CameraFeed />
      <SystemMonitor />
    </div>
    <div className="flex flex-col gap-4">
      <CommandConsole />
    </div>
  </div>
);
