"use client";
import { markSim } from "@/lib/learn/store";
import { useState } from "react";
import type { Block } from "@/lib/learn/types";
import Link from "next/link";
import { getLesson } from "@/lib/learn/catalog";
import { toggleStep, useLearn } from "@/lib/learn/store";
import { CheckIcon } from "../Icons";
import { Card, Rich } from "./ui";
import { Widget } from "./Widgets";

function Decision({ b }: { b: Extract<Block, { t: "decision" }> }) {
  const [i, setI] = useState<number | null>(null);
  return (
    <Card>
      <h3 className="mb-4 font-medium">{b.prompt}</h3>
      <div className="grid gap-2.5">
        {b.options.map((o, k) => (
          <button key={k} type="button" onClick={() => setI(k)} className={`rounded-2xl border px-5 py-3.5 text-start text-[15px] transition ${i === k ? (o.good ? "border-sage bg-[#e8f0eb]" : "border-gold bg-[#f6efdf]") : "border-hair bg-white/70 hover:border-stone"}`}>{o.text}</button>
        ))}
      </div>
      {i !== null && <p role="status" className="fade-up mt-4 text-sm leading-relaxed text-ink-2">{b.options[i].result}</p>}
    </Card>
  );
}
function Classify({ b }: { b: Extract<Block, { t: "classify" }> }) {
  const [ans, setAns] = useState<Record<number, number>>({});
  return (
    <Card>
      <h3 className="mb-4 font-medium">{b.prompt}</h3>
      <ul className="space-y-4">
        {b.items.map((it, k) => {
          const a = ans[k];
          return (
            <li key={k}>
              <p className="mb-2 text-[15px]">{it.text}</p>
              <div className="flex flex-wrap gap-2">
                {b.options.map((o, oi) => <button key={o} type="button" onClick={() => setAns((p) => ({ ...p, [k]: oi }))} className={`rounded-full border px-4 py-1.5 text-sm transition ${a === oi ? (oi === it.answer ? "border-sage bg-[#e8f0eb]" : "border-clay bg-[#f7e7e0]") : "border-hair bg-white/70 hover:border-stone"}`}>{o}</button>)}
              </div>
              {a !== undefined && <p role="status" className="fade-up mt-2 text-sm text-mute">{a === it.answer ? it.why : `לא בדיוק. ${it.why}`}</p>}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
function Steps({ b }: { b: Extract<Block, { t: "steps" }> }) {
  const { steps } = useLearn();
  const done = steps[b.id] ?? [];
  return (
    <Card>
      <div className="mb-4 flex items-center justify-between"><h3 className="font-medium">{b.title}</h3><span className="text-xs text-mute tabular-nums">{done.length}/{b.items.length}</span></div>
      <ol className="space-y-2">
        {b.items.map((it, i) => {
          const on = done.includes(i);
          return (
            <li key={i}>
              <button type="button" onClick={() => toggleStep(b.id, i)} aria-pressed={on} className="flex w-full items-start gap-3 rounded-2xl border border-hair bg-white/60 p-4 text-start transition hover:border-stone">
                <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${on ? "border-graphite bg-graphite text-canvas" : "border-stone"}`}>{on && <CheckIcon className="h-3.5 w-3.5" />}</span>
                <span><span className={`block text-[15px] ${on ? "text-mute line-through" : ""}`}>{it.text}</span>{it.detail && <span className="mt-1 block text-sm leading-relaxed text-mute">{it.detail}</span>}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-5">
      {blocks.map((b, i) => {
        switch (b.t) {
          case "p": return <p key={i} className="text-[17px] leading-[1.75] text-ink-2"><Rich text={b.text} /></p>;
          case "more": return <details key={i} className="group rounded-2xl border border-hair bg-white/50 px-5 py-3.5"><summary className="cursor-pointer text-[15px] font-medium text-ink-2">{b.title}</summary><p className="mt-3 text-[15px] leading-relaxed text-mute">{b.text}</p></details>;
          case "source": return <p key={i} className="text-xs leading-relaxed text-mute">מקור: <a href={b.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{b.label}</a>{b.note && <> · {b.note}</>}</p>;
          case "related": return (
            <div key={i} className="rounded-2xl border border-hair bg-white/50 px-5 py-4"><p className="mb-2.5 text-xs text-mute">קשור גם ל…</p>
              <div className="flex flex-wrap gap-2">{b.ids.map((id) => { const l = getLesson(id); return l ? <Link key={id} href={`/learn/${id}`} className="rounded-full border border-hair bg-white px-3.5 py-1.5 text-sm text-ink-2 transition hover:border-graphite">{l.title}</Link> : null; })}</div></div>
          );
          case "decision": return <Decision key={i} b={b} />;
          case "classify": return <Classify key={i} b={b} />;
          case "steps": return <Steps key={i} b={b} />;
          case "widget": return <div key={i} id={`w-${b.id}`} className="scroll-mt-24" onChangeCapture={() => markSim(b.id)}><Widget id={b.id} /></div>;
        }
      })}
    </div>
  );
}
