import { Area, AreaChart, ResponsiveContainer, YAxis } from 'recharts';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SystemMetric } from '@/types';

export interface MetricCardProps {
  label: string;
  unit: string;
  value: number;
  dataKey: keyof Pick<SystemMetric, 'cpu' | 'temp' | 'ram'>;
  series: SystemMetric[];
  icon: LucideIcon;
  thresholds?: { warn: number; danger: number };
  format?: (n: number) => string;
}

const defaultFormat = (n: number): string => n.toFixed(1);

export const MetricCard = ({
  label,
  unit,
  value,
  dataKey,
  series,
  icon: Icon,
  thresholds,
  format = defaultFormat,
}: MetricCardProps) => {
  const tone =
    thresholds && value >= thresholds.danger
      ? 'danger'
      : thresholds && value >= thresholds.warn
      ? 'warn'
      : 'ok';

  const stroke =
    tone === 'danger' ? '#f87171' : tone === 'warn' ? '#fbbf24' : '#a1a1aa';
  const gradientId = `grad-${dataKey}`;

  return (
    <div className="panel relative flex flex-col overflow-hidden">
      <div className="flex items-start justify-between gap-3 px-4 pt-3">
        <div className="flex flex-col">
          <span className="label">{label}</span>
          <div className="mt-1 flex items-baseline gap-1">
            <span
              className={cn(
                'font-mono text-2xl tracking-tight',
                tone === 'danger'
                  ? 'text-red-300'
                  : tone === 'warn'
                  ? 'text-amber-200'
                  : 'text-zinc-100',
              )}
            >
              {format(value)}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
              {unit}
            </span>
          </div>
        </div>
        <Icon className="h-4 w-4 text-zinc-500" strokeWidth={1.5} />
      </div>

      <div className="mt-2 h-14 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={stroke} stopOpacity={0.35} />
                <stop offset="100%" stopColor={stroke} stopOpacity={0} />
              </linearGradient>
            </defs>
            <YAxis hide domain={['auto', 'auto']} />
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={stroke}
              strokeWidth={1.25}
              fill={`url(#${gradientId})`}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
