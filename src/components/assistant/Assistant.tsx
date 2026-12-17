"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { buildLearner } from "@/lib/ai/learner";
import type { Block, ChatMsg, Source, StreamEvent } from "@/lib/ai/types";
import { getLesson } from "@/lib/learn/catalog";
import { useLearn } from "@/lib/learn/store";
import { Answer, BlockView } from "./Blocks";

const KEY = "b18:ai";
const OPENERS = [
  "יש לי 2,000 ש״ח ואני רוצה להתחיל להשקיע. מה האפשרויות שלי?",
  "איך אני יכולה לגרום לכסף שלי לצמוח?",
  "מה ההבדל בין השקעה במדד לבין פיקדון בבנק?",
  "האם אני יכולה להשקיע לפני גיל 18?",
  "איך אני יודעת איזו רמת סיכון מתאימה לי?",
];
type Saved = { share: boolean; msgs: ChatMsg[]; facts: Record<string, string> };

export function Assistant() {
  const learn = useLearn();
  const params = useSearchParams();
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [facts, setFacts] = useState<Record<string, string>>({});
  const [share, setShare] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [live, setLive] = useState<Block[]>([]);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as Saved | null; if (s) { setMsgs(s.msgs ?? []); setFacts(s.facts ?? {}); setShare(!!s.share); } } catch {}
    const q = params.get("q"); const lesson = params.get("lesson"); const l = lesson ? getLesson(lesson) : undefined;
    if (q) setInput(q); else if (l) setInput(`יש לי שאלה על השיעור ״${l.title}״: `);
    setLoaded(true);
  }, [params]);
  useEffect(() => { if (loaded) try { localStorage.setItem(KEY, JSON.stringify({ share, msgs: msgs.slice(-30), facts } satisfies Saved)); } catch {} }, [loaded, share, msgs, facts]);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, live, status]);

  const send = useCallback(async (text: string) => {
    const t = text.trim(); if (!t || busy) return;
    const next: ChatMsg[] = [...msgs, { role: "user", text: t }];
    setMsgs(next); setInput(""); setBusy(true); setError(null); setLive([]); setStatus("חושב…");
    const ac = new AbortController(); abort.current = ac;
    const blocks: Block[] = []; let answer = ""; let newFacts = { ...facts };
    try {
      const res = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, signal: ac.signal, body: JSON.stringify({ messages: next.map((m) => ({ role: m.role, text: m.blocks?.some((b) => b.t === "choices") && m.role === "assistant" ? m.text : m.text })), learner: share ? buildLearner(learn, newFacts) : (Object.keys(newFacts).length ? { facts: newFacts, overallPct: 0, tracks: [], doneLessons: [], concepts: [] } : null) }) });
      if (!res.ok || !res.body) throw new Error("http");
      const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = "";
      for (;;) {
        const { value, done } = await reader.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl; while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl); buf = buf.slice(nl + 1); if (!line.trim()) continue;
          let e: StreamEvent; try { e = JSON.parse(line); } catch { continue; }
          if (e.t === "status") setStatus(e.text);
          else if (e.t === "block") { blocks.push(e.block); setLive([...blocks]); }
          else if (e.t === "remember") { newFacts = { ...newFacts, [e.key]: e.value }; setFacts(newFacts); }
          else if (e.t === "text") answer = e.text;
          else if (e.t === "error") setError({ message: e.message, code: e.code });
        }
      }
    } catch (err) { if ((err as Error).name !== "AbortError") setError({ message: "אין חיבור לעוזר כרגע. נסו שוב." }); }
    setLive([]); setStatus(""); setBusy(false);
    if (answer || blocks.length) setMsgs((m) => [...m, { role: "assistant", text: answer, blocks }]);
  }, [busy, msgs, facts, share, learn]);

  const clear = () => { abort.current?.abort(); setMsgs([]); setFacts({}); setLive([]); setError(null); };
  const lastIdx = msgs.length - 1;

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-3xl flex-col px-5 pb-4 pt-6">
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <div><h1 className="text-xl font-semibold">Before AI</h1><p className="text-xs text-mute">מלווה לימודי לכסף והשקעות. לא ייעוץ השקעות מורשה.</p></div>
        <div className="ms-auto flex items-center gap-3 text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-ink-2"><input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} className="h-4 w-4 accent-graphite" />העוזר רואה את ההתקדמות שלי</label>
          {(msgs.length > 0 || Object.keys(facts).length > 0) && <button type="button" onClick={clear} className="text-mute underline decoration-hair underline-offset-2 hover:text-graphite">נקה שיחה וזיכרון</button>}
        </div>
      </div>

      <div className="flex-1 space-y-5" aria-live="polite">
        {msgs.length === 0 && (
          <div className="fade-up">
            <p className="mb-4 text-lg text-ink-2">אפשר לשאול כל דבר על כסף והשקעות. בלי שאלון חובה, ואני אבדוק מקורות אמיתיים כשצריך.</p>
            <div className="flex flex-col gap-2">{OPENERS.map((o) => <button key={o} type="button" onClick={() => send(o)} className="rounded-2xl border border-hair bg-white/70 px-4 py-3 text-start text-sm transition hover:border-graphite">{o}</button>)}</div>
          </div>
        )}
        {msgs.map((m, i) => {
          const sources = (m.blocks?.find((b) => b.t === "sources") as Extract<Block, { t: "sources" }> | undefined)?.items ?? [];
          return m.role === "user" ? (
            <div key={i} className="flex justify-start"><div className="max-w-[85%] rounded-3xl rounded-es-lg bg-graphite px-4 py-2.5 leading-relaxed text-canvas">{m.text}</div></div>
          ) : (
            <div key={i} className="space-y-3">
              {m.text && <div className="rounded-3xl rounded-ss-lg border border-hair bg-white px-4 py-3 shadow-[0_1px_0_rgba(31,33,37,.03)]"><Answer text={m.text} sources={sources as Source[]} /></div>}
              {m.blocks?.filter((b) => b.t !== "sources").map((b, k) => <BlockView key={k} b={b} active={i === lastIdx && !busy} onChoice={send} />)}
              {m.blocks?.filter((b) => b.t === "sources").map((b, k) => <BlockView key={`s${k}`} b={b} active={false} onChoice={send} />)}
            </div>
          );
        })}
        {busy && (
          <div className="space-y-3">
            {live.filter((b) => b.t !== "sources").map((b, k) => <BlockView key={k} b={b} active={false} onChoice={send} />)}
            <div className="flex items-center gap-2 text-sm text-mute"><span className="h-2 w-2 animate-pulse rounded-full bg-graphite" />{status}</div>
          </div>
        )}
        {error && (
          <div role="alert" className="rounded-2xl border border-clay/40 bg-clay/5 p-4 text-sm text-ink-2">
            {error.message}
            {error.code === "no_key" && <p className="mt-1 text-xs text-mute">זה נדרש להגדרה חד-פעמית של המורה. עד אז העוזר לא יכול לענות, ואני לא מדמה תשובות.</p>}
          </div>
        )}
        <div ref={bottom} />
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="sticky bottom-0 mt-4 bg-gradient-to-t from-canvas from-70% to-transparent pb-2 pt-3">
        <div className="flex items-end gap-2 rounded-3xl border border-hair bg-white p-2 focus-within:border-graphite">
          <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }} rows={1} placeholder="שאלו על השקעות, חיסכון, ריבית…" aria-label="הודעה לעוזר" className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-3 py-2 text-base outline-none" />
          <button type="submit" disabled={busy || !input.trim()} className="rounded-full bg-graphite px-5 py-2.5 text-sm text-canvas transition disabled:opacity-40">שליחה</button>
        </div>
        <p className="mt-2 text-center text-[11px] text-mute">הסימולציות הן המחשה ולא תחזית. ההחלטות שלך, ולעניינים אישיים כדאי להתייעץ עם הורה או איש מקצוע מורשה.</p>
      </form>
    </div>
  );
}
