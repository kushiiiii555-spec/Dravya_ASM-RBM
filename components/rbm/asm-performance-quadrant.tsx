"use client";

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  ResponsiveContainer,
} from "recharts";

export interface ASMPerformance {
  id: string;
  name: string;
  territory: string;
  sales: number;
  compliance: number;
}

interface ASMPerformanceQuadrantProps {
  data: ASMPerformance[];
  /** Fixed pixel height of the plotted chart area. */
  height?: number;
  /** Limit how many ASMs render as dots (highest weighted score first). Omit to show all. */
  limit?: number;
  /** Show the small quadrant-legend chip row above the chart. */
  showLegend?: boolean;
}

// Split point (%) for both axes — >=75 on an axis is "high" for that metric.
const THRESHOLD = 75;
// Padded domain so dots never sit flush against the plot edge.
const DOMAIN: [number, number] = [45, 100];

export function weightedScore(asm: { sales: number; compliance: number }) {
  return asm.sales * 0.6 + asm.compliance * 0.4;
}

const QUADRANTS = {
  high: { label: "High Performer", color: "#10b981" },
  salesOnly: { label: "Sales-Driven, Low Compliance", color: "#f59e0b" },
  complianceOnly: { label: "Compliant, Under-Selling", color: "#6366f1" },
  risk: { label: "Needs Attention", color: "#f43f5e" },
} as const;

function quadrantOf(asm: ASMPerformance) {
  const highSales = asm.sales >= THRESHOLD;
  const highCompliance = asm.compliance >= THRESHOLD;
  if (highSales && highCompliance) return QUADRANTS.high;
  if (highSales && !highCompliance) return QUADRANTS.salesOnly;
  if (!highSales && highCompliance) return QUADRANTS.complianceOnly;
  return QUADRANTS.risk;
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const asm = payload[0].payload as ASMPerformance;
  const q = quadrantOf(asm);
  return (
    <div className="rounded-xl bg-slate-900 text-white text-xs px-3.5 py-2.5 shadow-2xl min-w-[160px]">
      <p className="font-bold text-sm">{asm.name}</p>
      <p className="text-slate-400 text-[10px] mb-2">{asm.territory}</p>
      <div className="space-y-1">
        <p className="flex items-center justify-between gap-4">
          <span className="text-slate-400">Sales Achievement</span>
          <span className="font-bold text-amber-400">{asm.sales}%</span>
        </p>
        <p className="flex items-center justify-between gap-4">
          <span className="text-slate-400">Visit Compliance</span>
          <span className="font-bold text-indigo-400">{asm.compliance}%</span>
        </p>
        <p className="flex items-center justify-between gap-4">
          <span className="text-slate-400">Weighted Score</span>
          <span className="font-bold text-white">{Math.round(weightedScore(asm))}</span>
        </p>
      </div>
      <p className="mt-2 pt-2 border-t border-white/10 text-[11px] font-bold" style={{ color: q.color }}>
        {q.label}
      </p>
    </div>
  );
}

function CustomDot(props: any) {
  const { cx, cy, payload } = props as { cx: number; cy: number; payload: ASMPerformance };
  const q = quadrantOf(payload);
  return (
    <g>
      <circle cx={cx} cy={cy} r={9} fill={q.color} fillOpacity={0.18} />
      <circle cx={cx} cy={cy} r={5.5} fill={q.color} stroke="#fff" strokeWidth={2} />
      <text
        x={cx}
        y={cy - 13}
        textAnchor="middle"
        fontSize={10}
        fontWeight={700}
        className="fill-slate-600"
      >
        {payload.name.split(" ")[0]}
      </text>
    </g>
  );
}

export function ASMPerformanceQuadrant({ data, height = 300, limit, showLegend = true }: ASMPerformanceQuadrantProps) {
  const list =
    typeof limit === "number" ? [...data].sort((a, b) => weightedScore(b) - weightedScore(a)).slice(0, limit) : data;

  return (
    <div className="w-full">
      {showLegend && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-3 text-[10px] font-bold text-slate-500">
          {Object.values(QUADRANTS).map((q) => (
            <span key={q.label} className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: q.color }} /> {q.label}
            </span>
          ))}
        </div>
      )}

      <div className="relative w-full" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 16, right: 20, bottom: 24, left: 8 }}>
            {/* Quadrant background tints */}
            <ReferenceArea x1={THRESHOLD} x2={DOMAIN[1]} y1={THRESHOLD} y2={DOMAIN[1]} fill={QUADRANTS.high.color} fillOpacity={0.06} ifOverflow="hidden" />
            <ReferenceArea x1={DOMAIN[0]} x2={THRESHOLD} y1={THRESHOLD} y2={DOMAIN[1]} fill={QUADRANTS.complianceOnly.color} fillOpacity={0.05} ifOverflow="hidden" />
            <ReferenceArea x1={THRESHOLD} x2={DOMAIN[1]} y1={DOMAIN[0]} y2={THRESHOLD} fill={QUADRANTS.salesOnly.color} fillOpacity={0.05} ifOverflow="hidden" />
            <ReferenceArea x1={DOMAIN[0]} x2={THRESHOLD} y1={DOMAIN[0]} y2={THRESHOLD} fill={QUADRANTS.risk.color} fillOpacity={0.06} ifOverflow="hidden" />

            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />

            <XAxis
              type="number"
              dataKey="compliance"
              name="Visit Compliance"
              domain={DOMAIN}
              tickCount={6}
              unit="%"
              tick={{ fontSize: 10, fill: "#94a3b8", fontWeight: 700 }}
              axisLine={{ stroke: "#e2e8f0" }}
              tickLine={false}
              label={{
                value: "Visit Compliance %",
                position: "insideBottom",
                offset: -14,
                fontSize: 11,
                fontWeight: 700,
                fill: "#64748b",
              }}
            />
            <YAxis
              type="number"
              dataKey="sales"
              name="Sales Achievement"
              domain={DOMAIN}
              tickCount={6}
              unit="%"
              tick={{ fontSize: 10, fill: "#94a3b8", fontWeight: 700 }}
              axisLine={{ stroke: "#e2e8f0" }}
              tickLine={false}
              label={{
                value: "Sales Achievement %",
                angle: -90,
                position: "insideLeft",
                fontSize: 11,
                fontWeight: 700,
                fill: "#64748b",
              }}
            />

            <ReferenceLine x={THRESHOLD} stroke="#cbd5e1" strokeDasharray="4 4" />
            <ReferenceLine y={THRESHOLD} stroke="#cbd5e1" strokeDasharray="4 4" />

            <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: "3 3" }} />

            <Scatter data={list} shape={<CustomDot />} isAnimationActive={false} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
