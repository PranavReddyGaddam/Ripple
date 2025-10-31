type DonutGaugeProps = {
  value: number; // 0..1
  label?: string;
};

export default function DonutGauge({ value, label }: DonutGaugeProps) {
  const pct = Math.max(0, Math.min(1, value));
  const size = 120;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = pct * c;

  return (
    <div className="glass inline-flex flex-col items-center p-4">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#e2e8f0" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="#0ea5e9"
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${dash} ${c - dash}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <text x="50%" y="52%" dominantBaseline="middle" textAnchor="middle" className="fill-slate-800" fontSize="18" fontWeight={600}>
          {Math.round(pct * 100)}%
        </text>
      </svg>
      {label && <div className="mt-2 text-sm text-slate-600">{label}</div>}
    </div>
  );
}


