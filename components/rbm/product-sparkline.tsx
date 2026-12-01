"use client";

import { LineChart, Line, ResponsiveContainer } from "recharts";

interface SparklineProps {
  /** Raw values, oldest -> newest. */
  data: number[];
  /** Stroke color — hex, e.g. "#10b981" (emerald) or "#f43f5e" (rose). */
  color: string;
  height?: number;
}

/**
 * A tiny, label-free trend line — no axes, grid, or tooltip, just a smooth
 * stroke so the eye can instantly read the shape of the last 6 months.
 */
export function ProductSparkline({ data, color, height = 32 }: SparklineProps) {
  const chartData = data.map((value, i) => ({ i, value }));

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 3, right: 2, bottom: 3, left: 2 }}>
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
