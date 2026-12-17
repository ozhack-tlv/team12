"use client";
import { useId } from "react";

export const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-3xl border border-hair bg-white/70 p-5 sm:p-6 ${className}`}>{children}</div>
);
export const Rich = ({ text }: { text: string }) => (
  <>{text.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith("**") ? <b key={i} className="font-semibold text-graphite">{p.slice(2, -2)}</b> : <span key={i}>{p}</span>))}</>
);
export function Range({ label, value, min = 0, max, step = 1, onChange, format }: { label: string; value: number; min?: number; max: number; step?: number; onChange: (v: number) => void; format?: (v: number) => string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2.5 flex items-center justify-between text-sm"><span className="text-ink-2">{label}</span><span className="font-medium tabular-nums">{format ? format(value) : value}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    </div>
  );
}
export function NumField({ label, value, onChange, suffix, min = 0, step = 1, hint }: { label: string; value: number; onChange: (v: number) => void; suffix?: string; min?: number; step?: number; hint?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-ink-2">{label}</label>
      <div className="flex items-center gap-2 rounded-xl border border-hair bg-white/80 px-3 focus-within:border-graphite">
        <input id={id} type="number" inputMode="decimal" min={min} step={step} value={Number.isFinite(value) ? value : ""} onChange={(e) => onChange(e.target.value === "" ? 0 : +e.target.value)} className="w-full bg-transparent py-2.5 text-base outline-none tabular-nums" />
        {suffix && <span className="text-sm text-mute">{suffix}</span>}
      </div>
      {hint && <p className="mt-1 text-xs text-mute">{hint}</p>}
    </div>
  );
}
export const Stat = ({ label, value, tone = "" }: { label: string; value: string; tone?: string }) => (
  <div className="rounded-2xl bg-canvas p-4"><div className="mb-1 text-xs text-mute">{label}</div><div className={`text-xl font-semibold tabular-nums ${tone}`}>{value}</div></div>
);
export const Note = ({ children }: { children: React.ReactNode }) => <p className="text-xs leading-relaxed text-mute">{children}</p>;
export function Seg<T extends string | number>({ options, value, onChange }: { options: { v: T; l: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-full border border-hair bg-white/70 p-1">
      {options.map((o) => <button key={String(o.v)} type="button" onClick={() => onChange(o.v)} aria-pressed={value === o.v} className={`rounded-full px-4 py-1.5 text-sm transition ${value === o.v ? "bg-graphite text-canvas" : "text-mute"}`}>{o.l}</button>)}
    </div>
  );
}
export function LineChart({ series, height = 140 }: { series: { values: number[]; color: string; label: string }[]; height?: number }) {
  const w = 300; const all = series.flatMap((s) => s.values); const max = Math.max(...all, 1); const min = Math.min(...all, 0);
  const n = Math.max(...series.map((s) => s.values.length), 2);
  const pt = (v: number, i: number) => `${(i / (n - 1)) * w},${height - ((v - min) / (max - min || 1)) * (height - 8) - 4}`;
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${height}`} className="w-full" role="img" aria-label="גרף">
        {series.map((s) => <polyline key={s.label} points={s.values.map(pt).join(" ")} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />)}
      </svg>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-mute">{series.map((s) => <span key={s.label} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.label}</span>)}</div>
    </div>
  );
}
