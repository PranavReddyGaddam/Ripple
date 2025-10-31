"use client";
import Card from "@/components/Card";
import KPI from "@/components/KPI";
import DonutGauge from "@/components/DonutGauge";
import Sparkline from "@/components/Sparkline";
import Link from "next/link";
import BarMini from "@/components/BarMini";
import RadarMini from "@/components/RadarMini";

export default function HomePage() {
  return (
    <main className="space-y-6">
      {/* Top nav + header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-sky-900">Ripple</h1>
        </div>
        <Link className="pill" href="/trends">Live Trends →</Link>
      </div>

      {/* KPIs row - social oriented */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-6 xl:grid-cols-12">
        <KPI large className="xl:col-span-2" label="Posts today" value="1,264" />
        <KPI large className="xl:col-span-2" label="Trending topics" value="12" />
        <KPI large className="xl:col-span-2" label="Velocity Δ (24h)" value="+18%" sub="vs. previous 24h" />
        <KPI large className="xl:col-span-2" label="Unique authors" value="842" />
        <Card className="xl:col-span-4" title="Highlights">
          <ul className="text-sm space-y-2">
            <li>AI Regulation up 23% WoW</li>
            <li>OpenAI positive sentiment sustained</li>
            <li>Crypto volume cooling</li>
          </ul>
        </Card>
      </div>

      {/* Hero cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card title="Posting velocity">
          <div className="text-sm text-slate-600 mb-1">Posts per hour (last 24h)</div>
          <BarMini height={200} data={[12,18,14,20,25,22,28,30,27,26,24,21,20,23,25,29,32,30,28,26,22,20,18,15]} />
        </Card>
        <Card title="Sentiment health">
          <RadarMini labels={["Pos", "Neg", "Neu", "Momentum", "Volatility"]} values={[0.7, 0.2, 0.5, 0.6, 0.3]} color="#16a34a" />
        </Card>
        <Card title="Top hashtags today">
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="pill">#AI</span>
            <span className="pill">#regulation</span>
            <span className="pill">#openai</span>
            <span className="pill">#crypto</span>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex items-center justify-between"><span>AI Regulation</span><span>↑ 23%</span></li>
            <li className="flex items-center justify-between"><span>OpenAI</span><span>↑ 12%</span></li>
            <li className="flex items-center justify-between"><span>Crypto</span><span>↓ 5%</span></li>
          </ul>
        </Card>
      </div>

      {/* Lower row - source mix & composition */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card title="Source mix over time" className="lg:col-span-2">
          <Sparkline data={[120,180,160,220,200,260,230,300,280,310,295,330]} />
        </Card>
        <Card title="Source share">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-5 items-center">
            <div className="md:col-span-3 flex items-center justify-center">
              <DonutGauge value={0.7} label="twitter" />
            </div>
            <div className="md:col-span-2 text-xs text-slate-600">
              <ul className="space-y-2">
                <li className="flex items-center justify-between">
                  <span className="font-medium text-slate-800">Twitter</span>
                  <span>70%</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="font-medium text-slate-800">Reddit</span>
                  <span>20%</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="font-medium text-slate-800">News</span>
                  <span>10%</span>
                </li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </main>
  );
}
