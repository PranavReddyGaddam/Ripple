"use client";
import { useEffect, useState } from "react";
import { API_URL } from "@/lib/api";
import Card from "@/components/Card";
import KPI from "@/components/KPI";
import Sparkline from "@/components/Sparkline";
import WorldMap from "@/components/WorldMap";
import DonutGauge from "@/components/DonutGauge";

type Trend = { topic_id: number; label: string; volume: number; sentiment: number };

export default function TrendsPage() {
  const [data, setData] = useState<Trend[]>([]);
  const [volSeries, setVolSeries] = useState<number[]>([]);
  const [sentSeries, setSentSeries] = useState<number[]>([]);
  const [totalPosts, setTotalPosts] = useState(0);
  const [avgSent, setAvgSent] = useState(0);
  // Ripple Update: initial fetch for SSR/first paint parity
  useEffect(() => {
    fetch(`${API_URL}/trends`)
      .then((r) => r.json())
      .then((rows) => setData(rows))
      .catch(() => {});
  }, []);
  useEffect(() => {
    const es = new EventSource(`${API_URL}/trends/stream`);
    es.onmessage = (e) => {
      try {
        const rows: Trend[] = JSON.parse(e.data);
        setData(rows);
        const vol = rows.reduce((a, r) => a + (r.volume || 0), 0);
        const sent = rows.length ? rows.reduce((a, r) => a + r.sentiment, 0) / rows.length : 0;
        setVolSeries((s) => [...s.slice(-40), vol]);
        setSentSeries((s) => [...s.slice(-40), sent]);
        setTotalPosts((n) => (n + 1));
        setAvgSent(sent);
      } catch {}
    };
    return () => es.close();
  }, []);
  return (
    <main className="space-y-6">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-semibold">Live Trends</h1>
        <span className="pill inline-flex items-center gap-2 text-sky-600">
          <span className="inline-block h-2 w-2 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]" />
          Live
        </span>
      </div>

      {/* Top actions like the reference */}
      <div className="flex flex-wrap gap-2">
        <span className="pill">Directory</span>
        <span className="pill">Org Chat</span>
        <span className="pill">Insights</span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <KPI label="Topics streaming" value={data.length} />
        <KPI label="Total posts" value={totalPosts} />
        <Card title="Total Volume">
          <Sparkline data={volSeries} />
        </Card>
        <Card title="Avg Sentiment">
          <Sparkline data={sentSeries} color="#16a34a" />
        </Card>
      </div>

      {/* Geo + right rail mirrors reference */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 items-stretch">
        <Card title="Map Session" className="relative lg:col-span-2">
          {(() => {
            // Temporary mapping: distribute by label keywords
            const counts = { us: 0, eu: 0, au: 0 };
            data.forEach((t) => {
              const l = t.label.toLowerCase();
              if (l.includes("ai") || l.includes("regulation")) counts.us += t.volume || 0;
              else if (l.includes("crypto")) counts.eu += t.volume || 0;
              else counts.au += t.volume || 0;
            });
            const bubbles = [
              { x: 240, y: 170, r: 8 + Math.min(30, counts.us), label: counts.us ? `US ${counts.us}` : undefined },
              { x: 420, y: 150, r: 8 + Math.min(30, counts.eu), label: counts.eu ? `EU ${counts.eu}` : undefined },
              { x: 630, y: 240, r: 8 + Math.min(30, counts.au), label: counts.au ? `AU ${counts.au}` : undefined },
            ];
            return (
              <div className="relative">
                <WorldMap bubbles={bubbles} />
                <div className="glass absolute left-10 top-8 w-64 p-3">
                  <div className="text-sm font-medium">Top Source</div>
                  <div className="text-xs text-slate-600">Live post sessions</div>
                </div>
              </div>
            );
          })()}
        </Card>
        <div className="flex flex-col gap-4">
          <Card title="Sentiment Health">
            <div className="flex items-center justify-center"><DonutGauge value={(avgSent + 1) / 2} label={`${(avgSent*100).toFixed(0)} index`} /></div>
          </Card>
          <Card title="Session History">
            <ul className="space-y-2 text-sm">
            {data.slice(0, 6).map((t) => (
              <li key={t.topic_id} className="flex items-center justify-between">
                <span>{t.label}</span>
                <span className="text-slate-500">{t.volume}</span>
              </li>
            ))}
            </ul>
          </Card>
        </div>
      </div>

      <Card className="mt-4">
        <table className="w-full">
          <thead className="text-slate-600">
            <tr>
              <th className="py-2 text-left">Topic</th>
              <th className="py-2 text-right">Volume</th>
              <th className="py-2 text-right">Sentiment</th>
            </tr>
          </thead>
          <tbody className="text-slate-900/90">
            {data.map((t) => (
              <tr key={t.topic_id} className="border-t border-white/20">
                <td className="py-3">{t.label}</td>
                <td className="py-3 text-right">{t.volume}</td>
                <td className="py-3 text-right" style={{ color: t.sentiment > 0.15 ? "#16a34a" : t.sentiment < -0.15 ? "#ef4444" : "#334155" }}>
                  {t.sentiment.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </main>
  );
}
