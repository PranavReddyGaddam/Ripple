"use client";
import { Bar, BarChart, ResponsiveContainer } from "recharts";

type BarMiniProps = { data: number[]; color?: string; height?: number };

export default function BarMini({ data, color = "#fec41b", height = 160 }: BarMiniProps) {
  const series = data.map((v, i) => ({ i, v }));
  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer>
        <BarChart data={series} margin={{ top: 4, bottom: 0, left: 0, right: 0 }}>
          <Bar dataKey="v" fill={color} radius={[6, 6, 0, 0]} barSize={10} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}


