"use client";
import { useState } from "react";
import type { Question } from "@/lib/learn/types";
import { CheckIcon, AlertIcon } from "../Icons";

/** One question with instant feedback. `onAnswer` fires on every attempt; wrong answers can be retried when `retry` is set. */
export function QuestionCard({ q, onAnswer, retry = false, index }: { q: Question; onAnswer: (ok: boolean) => void; retry?: boolean; index?: number }) {
  const [picked, setPicked] = useState<number | null>(null);
  const ok = picked !== null && picked === q.answer;
  const pick = (i: number) => { if (picked !== null && (ok || !retry)) return; setPicked(i); onAnswer(i === q.answer); };
  return (
    <div>
      {index !== undefined && <p className="mb-1 text-xs text-mute">שאלה {index}</p>}
      <h3 className="mb-4 text-lg font-medium leading-snug">{q.prompt}</h3>
      <div className="grid gap-2.5" role="group" aria-label="תשובות">
        {q.options.map((o, i) => {
          const chosen = picked === i;
          const state = picked === null ? "border-hair bg-white/70 hover:border-stone" : i === q.answer && picked !== null && (ok || !retry) ? "border-sage bg-[#e8f0eb]" : chosen ? "border-clay bg-[#f7e7e0]" : "border-hair bg-white/40 text-mute";
          return <button key={i} type="button" onClick={() => pick(i)} className={`rounded-2xl border px-5 py-3.5 text-start text-[15px] transition ${state} ${chosen && ok ? "pop" : ""}`}>{o}</button>;
        })}
      </div>
      {picked !== null && (
        <div role="status" className={`fade-up mt-4 flex gap-3 rounded-2xl p-4 text-sm leading-relaxed ${ok ? "bg-[#e8f0eb] text-[#2f5a45]" : "bg-[#f7e7e0] text-[#7d3d24]"}`}>
          {ok ? <CheckIcon className="mt-0.5 h-5 w-5 shrink-0" /> : <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />}
          <div>
            <p>{q.explain}</p>
            {!ok && retry && <button type="button" onClick={() => setPicked(null)} className="mt-2 font-medium underline underline-offset-4">נסו שוב</button>}
          </div>
        </div>
      )}
    </div>
  );
}
