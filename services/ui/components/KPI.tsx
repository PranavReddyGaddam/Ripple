import Sparkline from "./Sparkline";

type KPIProps = {
  label: string;
  value: string | number;
  sub?: string;
  className?: string;
  trend?: number[];
  color?: string;
  large?: boolean;
};

export default function KPI({ label, value, sub, className, trend, color, large }: KPIProps) {
  return (
    <div className={`glass p-3 text-center ${className ?? ""}`}>
      <div className={`${large ? "text-base" : "text-sm"} text-slate-700`}>{label}</div>
      <div className={`mt-1 ${large ? "text-5xl" : "text-3xl"} font-semibold`}>{value}</div>
      {sub && <div className={`${large ? "text-base" : "text-sm"} text-slate-600 mt-1`}>{sub}</div>}
      {trend && (
        <div className="mt-2">
          <Sparkline data={trend} color={color} height={28} />
        </div>
      )}
    </div>
  );
}


