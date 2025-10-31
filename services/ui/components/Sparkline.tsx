"use client";
import { Line, LineChart, ResponsiveContainer } from "recharts";

type SparklineProps = { data: number[]; color?: string; height?: number };

export default function Sparkline({ data, color = "#0ea5e9", height = 40 }: SparklineProps) {
  const series = data.map((v, i) => ({ i, v }));
  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer>
        <LineChart data={series} margin={{ top: 6, bottom: 0, left: 0, right: 0 }}>
          <Line type="monotone" dataKey="v" stroke={color} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}


