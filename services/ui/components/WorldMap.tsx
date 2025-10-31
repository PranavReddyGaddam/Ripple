type Bubble = { x: number; y: number; r: number; label?: string };

type WorldMapProps = {
  bubbles: Bubble[];
};

// Lightweight world silhouette + bubbles. Not a precise map, but good for
// activity visualization without adding heavy deps.
export default function WorldMap({ bubbles }: WorldMapProps) {
  return (
    <svg viewBox="0 0 800 400" className="w-full h-64">
      {/* world background silhouette (very rough) */}
      <path
        d="M30,200 C120,60 240,80 320,120 C420,170 520,120 620,160 C700,190 740,210 770,230 C730,320 660,360 540,360 C420,360 360,320 260,330 C200,335 120,320 60,280 C40,260 25,240 30,200 Z"
        fill="#e2e8f0"
        opacity="0.6"
      />
      {bubbles.map((b, i) => (
        <g key={i}>
          <circle cx={b.x} cy={b.y} r={b.r + 6} fill="#0ea5e9" opacity="0.2" />
          <circle cx={b.x} cy={b.y} r={b.r} fill="#0ea5e9" opacity="0.7" />
          {b.label && (
            <text x={b.x} y={b.y - b.r - 6} textAnchor="middle" className="fill-slate-700" fontSize="10">
              {b.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}


