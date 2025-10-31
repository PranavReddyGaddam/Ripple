"use client";
import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer } from "recharts";

type RadarMiniProps = {
  labels: string[];
  values: number[]; // 0..1
  color?: string;
  height?: number;
};

export default function RadarMini({ labels, values, color = "#0ea5e9", height = 220 }: RadarMiniProps) {
  const data = labels.map((name, i) => ({ name, value: Math.max(0, Math.min(1, values[i] ?? 0)) }));
  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer>
        <RadarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
          <PolarGrid gridType="polygon" stroke="#64748b" strokeOpacity={0.8} />
          <PolarAngleAxis dataKey="name" tick={{ fill: "#1e293b", fontSize: 11 }} />
          <Radar dataKey="value" stroke={color} fill={color} fillOpacity={0.35} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}


