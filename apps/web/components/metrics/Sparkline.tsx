"use client";

import { Area, AreaChart, ResponsiveContainer, YAxis } from "recharts";
import { MetricPoint } from "@/lib/types";

interface SparklineProps {
  data: MetricPoint[];
  color?: string;
}

export function Sparkline({ data, color = "var(--accent-solid)" }: SparklineProps) {
  if (data.length < 2) {
    return <div className="h-10 w-full" />;
  }

  return (
    <div className="h-10 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="sparklineFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <YAxis hide domain={["dataMin - 1", "dataMax + 1"]} />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fill="url(#sparklineFill)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
