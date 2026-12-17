"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { growth, realValue } from "@/lib/ai/finance";
import type { Block, Card, Source } from "@/lib/ai/types";
import { getLesson } from "@/lib/learn/catalog";
import { ils } from "@/lib/learn/format";
import { NumField, Range } from "@/components/learn/ui";
import { MiniVideo } from "@/components/learn/MiniVideo";
import { getVideo } from "@/lib/learn/videos";

const COLORS = ["#6b8f71", "#b4694a", "#5b84a8", "#b8913a"];
const RISK: Record<string, string> = { "נמוך": "bg-sage/15 text-sage", "בינוני": "bg-gold/15 text-gold", "גבוה": "bg-clay/15 text-clay" };

export function Sim({ b }: { b: Extract<Block, { t: "sim" }> }) {
  const [initial, setInitial] = useState(b.initial);
  const [monthly, setMonthly] = useState(b.monthly);
  const [years, setYears] = useState(Math.min(40, Math.max(1, b.years)));
  const series = useMemo(() => b.scenarios.map((s) => growth({ initial, monthly, years }, s)), [b.scenarios, initial, monthly, years]);
  const max = Math.max(1, ...series.flatMap((s) => s.points));
  const W = 320, H = 130;
  const x = (i: number) => (i / years) * W;
  const y = (v: number) => H - (v / max) * (H - 6) - 3;
  return (
    <div className="rounded-2xl border border-hair bg-white/80 p-4">
      <div className="mb-1 text-sm font-semibold">{b.title}</div>
      <p className="mb-3 text-xs text-mute">סימולציה להמחשה בלבד. התשואות בדוגמה אינן תחזית ואינן הבטחה.</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <NumField label="סכום התחלתי" value={initial} onChange={setInitial} suffix="₪" step={100} />
        <NumField label="הפקדה חודשית" value={monthly} onChange={setMonthly} suffix="₪" step={50} />
        <Range label="שנים" value={years} min={1} max={40} onChange={setYears} />
      </div>
      <div dir="ltr" className="mt-4">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-36 w-full" role="img" aria-label="גרף צמיחה של תרחישים">
          {series.map((s, i) => <polyline key={s.name} fill="none" stroke={COLORS[i % 4]} strokeWidth="2" strokeLinejoin="round" points={s.points.map((v, k) => `${x(k)},${y(v)}`).join(" ")} />)}
          <line x1="0" y1={H - 3} x2={W} y2={H - 3} stroke="currentColor" opacity=".15" />
        </svg>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-xs text-mute"><th className="py-1 text-start font-normal">תרחיש</th><th className="text-start font-normal">הופקד</th><th className="text-start font-normal">בסוף</th>{b.inflation !== undefined && <th className="text-start font-normal">ערך ריאלי</th>}</tr></thead>
          <tbody>{series.map((s, i) => (
            <tr key={s.name} className="border-t border-hair">
              <td className="py-1.5"><span className="me-2 inline-block h-2 w-2 rounded-full" style={{ background: COLORS[i % 4] }} />{s.name} <span className="text-xs text-mute">({s.shock !== undefined ? `שנה 1: ${s.shock}%, אחר כך ${s.rate}%` : `${s.rate}% בשנה`})</span></td>
              <td className="tabular-nums">{ils(s.deposited)}</td><td className="font-medium tabular-nums">{ils(s.final)}</td>
              {b.inflation !== undefined && <td className="tabular-nums">{ils(realValue(s.final, b.inflation, years))}</td>}
            </tr>))}</tbody>
        </table>
      </div>
      {b.inflation !== undefined && <p className="mt-2 text-xs text-mute">ערך ריאלי: בהנחת אינפלציה של {b.inflation}% בשנה (הנחה להמחשה).</p>}
    </div>
  );
}

function CardView({ c }: { c: Card }) {
  return (
    <div className="rounded-2xl border border-hair bg-white/80 p-4">
      <div className="mb-2 flex items-start justify-between gap-2"><div className="font-semibold">{c.name}</div><span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs ${RISK[c.risk] ?? ""}`}>סיכון {c.risk}</span></div>
      <p className="text-sm text-ink-2">{c.what}</p>
      <p className="mt-2 text-sm text-ink-2"><b className="font-medium text-graphite">למה זה מתאים: </b>{c.why}</p>
      <details className="mt-2 text-sm text-ink-2">
        <summary className="cursor-pointer text-graphite">פרטים נוספים</summary>
        <dl className="mt-2 space-y-1.5">
          {([["איך זה עובד", c.how], ["נכסים", c.assets], ["נזילות", c.liquidity], ["עמלות ומיסוי", c.feesTax], ["תרחישי רווח והפסד", c.outcomes], ["גיל ומגבלות", c.ageRules]] as const).map(([k, v]) => <div key={k}><dt className="inline font-medium text-graphite">{k}: </dt><dd className="inline">{v}</dd></div>)}
          <div><dt className="inline font-medium text-graphite">יתרונות: </dt><dd className="inline">{c.pros.join(" · ")}</dd></div>
          <div><dt className="inline font-medium text-graphite">חסרונות: </dt><dd className="inline">{c.cons.join(" · ")}</dd></div>
        </dl>
      </details>
    </div>
  );
}

export function BlockView({ b, onChoice, active }: { b: Block; onChoice: (t: string) => void; active: boolean }) {
  if (b.t === "sim") return <Sim b={b} />;
  if (b.t === "video") { const v = getVideo(b.id); return v ? <MiniVideo video={v} /> : null; }
  if (b.t === "cards") return <div className="grid gap-3 md:grid-cols-2">{b.items.slice(0, 4).map((c, i) => <CardView key={i} c={c} />)}</div>;
  if (b.t === "table") return (
    <div className="overflow-x-auto rounded-2xl border border-hair bg-white/80 p-3">
      {b.title && <div className="mb-2 px-1 text-sm font-semibold">{b.title}</div>}
      <table className="w-full text-sm"><thead><tr>{b.columns.map((c, i) => <th key={i} className="px-2 py-1.5 text-start text-xs font-medium text-mute">{c}</th>)}</tr></thead>
        <tbody>{b.rows.map((r, i) => <tr key={i} className="border-t border-hair">{r.map((c, k) => <td key={k} className="px-2 py-2 align-top text-ink-2">{c}</td>)}</tr>)}</tbody></table>
    </div>
  );
  if (b.t === "lessons") return (
    <div className="flex flex-wrap gap-2">{b.ids.map((id) => { const l = getLesson(id); return l ? <Link key={id} href={`/learn/${id}`} className="rounded-full border border-hair bg-white/80 px-3.5 py-1.5 text-sm hover:border-graphite">לשיעור: {l.title}</Link> : null; })}</div>
  );
  if (b.t === "choices") return (
    <div className="rounded-2xl border border-hair bg-cream/60 p-4">
      <div className="mb-2.5 text-sm font-medium">{b.question}</div>
      <div className="flex flex-wrap gap-2">{b.options.map((o) => <button key={o} type="button" disabled={!active} onClick={() => onChoice(o)} className="rounded-full border border-hair bg-white px-3.5 py-1.5 text-sm transition enabled:hover:border-graphite disabled:opacity-50">{o}</button>)}</div>
    </div>
  );
  return (
    <div className="rounded-2xl border border-hair bg-white/80 p-4">
      <div className="mb-2 text-sm font-semibold">מקורות שנבדקו</div>
      <ol className="space-y-1.5 text-sm">{b.items.map((s: Source) => (
        <li key={s.n} id={`src-${s.n}`} className="text-ink-2"><span className="text-mute">[{s.n}] </span><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline decoration-hair underline-offset-2 hover:decoration-graphite">{s.title}</a><span className="text-mute"> · {s.publisher}{s.date ? ` · ${s.date}` : ""}</span></li>))}</ol>
    </div>
  );
}

const TAGS = "עובדה|נתון היסטורי|הערכה|תחזית|דעה מקצועית|סימולציה";
export function Answer({ text, sources }: { text: string; sources: Source[] }) {
  const parts = text.split(new RegExp(`(\\[(?:${TAGS})\\]|\\[\\d+\\]|\\*\\*[^*]+\\*\\*)`, "g"));
  return (
    <div className="whitespace-pre-wrap leading-relaxed">
      {parts.map((p, i) => {
        const tag = p.match(new RegExp(`^\\[(${TAGS})\\]$`));
        if (tag) return <span key={i} className="mx-1 inline-block rounded-full bg-cream px-2 py-0.5 align-middle text-[11px] text-ink-2">{tag[1]}</span>;
        const n = p.match(/^\[(\d+)\]$/);
        if (n) { const s = sources[+n[1] - 1]; return s ? <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="mx-0.5 align-super text-[11px] text-sky underline">{p}</a> : null; }
        if (p.startsWith("**")) return <b key={i} className="font-semibold text-graphite">{p.slice(2, -2)}</b>;
        return <span key={i}>{p}</span>;
      })}
    </div>
  );
}
