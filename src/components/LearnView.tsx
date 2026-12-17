"use client";
import { AskAI } from "@/components/AskAI";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LESSONS, lessonsOf, nextLesson, overallProgress, trackProgress, TRACKS } from "@/lib/learn/catalog";
import { setTrackOpen, useLearn } from "@/lib/learn/store";
import { CheckIcon } from "./Icons";
import { MinuteCard, pickVideo } from "./MinuteCard";
import { ProgressBar } from "./ProgressBar";

export function LearnView() {
  const s = useLearn();
  const [now, setNow] = useState(0);
  useEffect(() => { setNow(Date.now()); }, []);
  const video = s.ready && now ? pickVideo(s, now) : null;
  const next = nextLesson(s);
  const currentTrack = next?.track ?? "basics";
  const all = overallProgress(s);
  return (
    <main className="mx-auto max-w-2xl px-5 pt-12">
      <h1 className="text-4xl font-semibold tracking-tight">למידה</h1>
      <p className="mt-3 mb-6 text-lg text-mute">שלושה מסלולים, שיעורים של 2–4 דקות. אפשר להתחיל מכל מקום.</p>
      <div className="mb-10"><div className="mb-2 flex justify-between text-sm"><span className="text-mute">{s.ready ? all.done : 0} מתוך {LESSONS.length} שיעורים</span><span className="tabular-nums">{s.ready ? all.pct : 0}%</span></div><ProgressBar pct={s.ready ? all.pct : 0} label="התקדמות כללית" /></div>

      {video && <div className="mb-6"><MinuteCard video={video} /></div>}

      <div className="space-y-4">
        {TRACKS.map((t, ti) => {
          const p = trackProgress(s, t.id); const open = s.openTracks[t.id] ?? t.id === currentTrack;
          return (
            <section key={t.id} className="rounded-3xl border border-hair bg-white/70">
              <button type="button" onClick={() => setTrackOpen(t.id, !open)} aria-expanded={open} className="flex w-full items-center justify-between gap-4 p-6 text-start">
                <span><span className="mb-1 block text-xs text-mute">מסלול {ti + 1}</span><span className="block text-xl font-semibold">{t.title}</span><span className="mt-1 block text-sm text-mute">{t.subtitle}</span></span>
                <span className="shrink-0 text-end"><span className="block text-lg font-semibold tabular-nums">{s.ready ? p.pct : 0}%</span><span className="text-xs text-mute">{s.ready ? p.done : 0}/{p.total}</span></span>
              </button>
              <div className="px-6 pb-1"><ProgressBar pct={s.ready ? p.pct : 0} label={t.title} /></div>
              {open && (
                <ul className="fade-up mt-4 border-t border-hair">
                  {lessonsOf(t.id).map((l) => {
                    const done = s.ready && !!s.done[l.id];
                    return (
                      <li key={l.id} className="border-b border-hair last:border-0">
                        <Link href={`/learn/${l.id}`} className="flex items-center gap-4 px-6 py-4 transition hover:bg-canvas">
                          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${done ? "border-graphite bg-graphite text-canvas" : "border-stone"}`}>{done && <CheckIcon className="h-3.5 w-3.5" />}</span>
                          <span className="min-w-0 flex-1"><span className="block text-[15px]">{l.title}</span><span className="text-xs text-mute">{l.kind === "guide" ? "מדריך" : "שיעור"} · {l.minutes} דקות</span></span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
      <div className="mt-6 grid gap-3"><Link href="/tools" className="rounded-3xl border border-hair bg-white/70 p-5 transition hover:border-graphite"><div className="font-semibold">ארגז כלים</div><div className="text-sm text-mute">מחשבונים, בודק הונאות ומילון</div></Link></div>
      <AskAI q="יש לי 2,000 ש״ח ואני רוצה להתחיל להשקיע. מה האפשרויות שלי?" className="mt-3" />
    </main>
  );
}
