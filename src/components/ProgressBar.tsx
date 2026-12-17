export function ProgressBar({ pct, label, tone = "bg-graphite" }: { pct: number; label?: string; tone?: string }) {
  return <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-2 w-full overflow-hidden rounded-full bg-sand"><div className={`h-full rounded-full transition-all duration-700 ${tone}`} style={{ width: `${pct}%` }} /></div>;
}
