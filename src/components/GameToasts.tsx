"use client";
import { useEffect, useState } from "react";
import type { Toast } from "@/lib/learn/game";
import { onToasts } from "@/lib/learn/store";

type T = Toast & { id: number };
let seq = 0;
const TONE: Record<Toast["kind"], string> = { xp: "bg-gold/20 text-[#7a5d1f]", streak: "bg-clay/15 text-[#8a4a2e]" };

/** Small, non-blocking notices (XP, streak). They fade away on their own and never need a click. */
export function GameToasts() {
  const [items, setItems] = useState<T[]>([]);
  useEffect(() => onToasts((ts) => {
    const mapped = ts.map((t) => ({ ...t, id: ++seq }));
    setItems((cur) => [...cur, ...mapped].slice(-3));
    mapped.forEach((m) => setTimeout(() => setItems((cur) => cur.filter((x) => x.id !== m.id)), m.kind === "xp" ? 2600 : 4200));
  }), []);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={`toast-in flex items-center gap-3 rounded-full border border-hair bg-white px-4 py-2.5 shadow-[0_10px_30px_-12px_rgba(31,33,37,.35)]`}>
          <span className={`rounded-full px-2.5 py-0.5 text-sm font-semibold tabular-nums ${TONE[t.kind]}`}>{t.text}</span>
          {t.sub && <span className="text-sm text-ink-2">{t.sub}</span>}
        </div>
      ))}
    </div>
  );
}
