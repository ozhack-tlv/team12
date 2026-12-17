"use client";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { sendFeedback } from "@/lib/feedback";

const KINDS = [{ v: "topic", l: "הצעה לנושא" }, { v: "bug", l: "דיווח על תקלה" }, { v: "feedback", l: "משוב" }];

export function FeedbackForm() {
  const [open, setOpen] = useState(false); const [kind, setKind] = useState("topic"); const [text, setText] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null); const [pending, start] = useTransition();
  const path = usePathname();
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => { const r = await sendFeedback(kind, text, path); setMsg({ ok: r.ok, text: r.message }); if (r.ok) setText(""); });
  };
  return (
    <div className="text-sm">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="underline decoration-hair underline-offset-4 hover:decoration-graphite">מה הייתם רוצים ללמוד? להציע נושא, לדווח על תקלה או לשלוח משוב</button>
      {open && (
        <form onSubmit={submit} className="fade-up mt-3 max-w-md space-y-3 rounded-2xl border border-hair bg-white/70 p-4">
          <div className="flex flex-wrap gap-2">{KINDS.map((k) => <button key={k.v} type="button" aria-pressed={kind === k.v} onClick={() => setKind(k.v)} className={`rounded-full border px-3.5 py-1.5 text-xs ${kind === k.v ? "border-graphite bg-graphite text-canvas" : "border-hair bg-white"}`}>{k.l}</button>)}</div>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={1000} aria-label="ההודעה שלך" placeholder="מה תרצו לספר לנו? (בלי שם ובלי פרטים אישיים)" className="w-full resize-none rounded-xl border border-hair bg-white p-3 text-base outline-none focus:border-graphite" />
          <div className="flex items-center gap-3"><button type="submit" disabled={pending || text.trim().length < 3} className="rounded-full bg-graphite px-5 py-2 text-sm text-canvas disabled:opacity-40">{pending ? "שולח…" : "שליחה"}</button>{msg && <span role="status" className={msg.ok ? "text-sage" : "text-clay"}>{msg.text}</span>}</div>
        </form>
      )}
    </div>
  );
}
