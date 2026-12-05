export default function ProgressBar({ label, value, color = 'bg-emerald-600', detail }: { label: string; value: number; color?: string; detail?: string }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm"><span className="font-medium text-slate-700">{label}</span><span className="shrink-0 font-bold tabular-nums text-emerald-800">{detail ?? `${value}%`}</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>
    </div>
  );
}
