import { Cpu, Thermometer, MemoryStick } from 'lucide-react';
import { Panel } from '@/components/shared/Panel';
import { MetricCard } from './MetricCard';
import { useSystemMetrics } from './useSystemMetrics';

export const SystemMonitor = () => {
  const { series, latest } = useSystemMetrics();

  return (
    <Panel
      title="System Health"
      subtitle="rolling · 90s window"
      actions={
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
          {series.length.toString().padStart(2, '0')} samples
        </span>
      }
      bodyClassName="p-3"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <MetricCard
          label="CPU Load"
          unit="%"
          value={latest.cpu}
          dataKey="cpu"
          series={series}
          icon={Cpu}
          thresholds={{ warn: 70, danger: 88 }}
        />
        <MetricCard
          label="SoC Temp"
          unit="°C"
          value={latest.temp}
          dataKey="temp"
          series={series}
          icon={Thermometer}
          thresholds={{ warn: 70, danger: 80 }}
        />
        <MetricCard
          label="Memory"
          unit="%"
          value={latest.ram}
          dataKey="ram"
          series={series}
          icon={MemoryStick}
          thresholds={{ warn: 75, danger: 90 }}
        />
      </div>
    </Panel>
  );
};
