import { useEffect, useRef, useState } from 'react';
import type { SystemMetric } from '@/types';
import { clamp } from '@/lib/utils';

const MAX_POINTS = 60;
const TICK_MS = 1500;

const initialPoint = (): SystemMetric => ({
  t: Date.now(),
  cpu: 22 + Math.random() * 10,
  temp: 48 + Math.random() * 3,
  ram: 38 + Math.random() * 6,
});

const nextPoint = (prev: SystemMetric): SystemMetric => {
  const drift = (base: number, range: number, max = 100) =>
    clamp(base + (Math.random() - 0.5) * range, 0, max);
  return {
    t: Date.now(),
    cpu: drift(prev.cpu, 8),
    temp: drift(prev.temp, 1.2, 90),
    ram: drift(prev.ram, 3),
  };
};

export interface SystemMetricsState {
  series: SystemMetric[];
  latest: SystemMetric;
}

/**
 * Generates a rolling series of simulated CPU / Temp / RAM samples.
 *
 * Replace the `nextPoint` source with a `fetch` to a Pi-side metrics
 * endpoint (or WebSocket subscription) once the backend is wired up —
 * the shape of `SystemMetric` is what consumers depend on.
 */
export const useSystemMetrics = (): SystemMetricsState => {
  const [series, setSeries] = useState<SystemMetric[]>(() => {
    const seed = initialPoint();
    const out: SystemMetric[] = [seed];
    for (let i = 1; i < MAX_POINTS; i += 1) {
      const prev = out[i - 1]!;
      out.push({ ...nextPoint(prev), t: prev.t + TICK_MS });
    }
    return out;
  });
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    timerRef.current = window.setInterval(() => {
      setSeries((prev) => {
        const last = prev[prev.length - 1] ?? initialPoint();
        const next = nextPoint(last);
        const trimmed = prev.length >= MAX_POINTS ? prev.slice(1) : prev;
        return [...trimmed, next];
      });
    }, TICK_MS);
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const latest = series[series.length - 1] ?? initialPoint();
  return { series, latest };
};
