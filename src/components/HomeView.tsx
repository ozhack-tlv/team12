"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { greeting } from "@/lib/learn/game";
import { nextLesson, overallProgress } from "@/lib/learn/catalog";
import { useLearn } from "@/lib/learn/store";
import { DailyChallengeCard } from "./DailyChallenge";
import { ArrowIcon } from "./Icons";
import { ProgressBar } from "./ProgressBar";

export function HomeView() {
  const s = useLearn();
  // Time-dependent content is computed only on the client, after hydration.
  const [now, setNow] = useState(0);
  useEffect(() => { setNow(Date.now()); }, []);
  const next = nextLesson(s); const all = overallProgress(s);
  const started = s.ready && (all.done > 0 || !!s.last);
  const g = s.ready && now ? greeting(s, now) : null;
  return (
    <main className="mx-auto max-w-4xl px-5 pb-4">
      <section className="relative pb-6 pt-8 sm:pt-12">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[280px] bg-[radial-gradient(ellipse_at_50%_0%,#efe7d6_0%,transparent_70%)]" />
        {g ? (
          <div className="fade-up">
            <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{g.title}{g.title === "היי" ? "" : ","}</h1>
            <p className="mt-2 max-w-xl text-base leading-relaxed text-ink-2 sm:text-lg">{g.line}</p>
          </div>
        ) : (
          <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">הכסף שלך. העתיד שלך.</h1>
        )}
      </section>

      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-5">
          {next ? (
            <Link href={`/learn/${next.id}`} className="group flex flex-col rounded-3xl bg-white p-6 shadow-[0_1px_0_rgba(31,33,37,.04),0_18px_40px_-28px_rgba(31,33,37,.25)] ring-1 ring-hair transition hover:ring-stone md:col-span-3">
              <div className="mb-3 flex items-center justify-between text-xs text-mute"><span>{started ? "המשיכו מהמקום שעצרתם" : "התחילו מכאן"}</span><span>{next.kind === "guide" ? "מדריך" : "שיעור"} · {next.minutes} דקות</span></div>
              <h2 className="mb-4 text-xl font-semibold leading-snug tracking-tight sm:text-2xl">{next.title}</h2>
              <div className="mb-5"><ProgressBar pct={s.ready ? all.pct : 0} label="התקדמות כללית" /></div>
              <span className="mt-auto inline-flex items-center gap-2 self-start rounded-full bg-graphite px-6 py-3 text-sm font-medium text-canvas">{started ? "להמשך" : "בואו נתחיל"}<ArrowIcon className="h-4 w-4 transition group-hover:-translate-x-1" /></span>
            </Link>
          ) : (
            <div className="rounded-3xl border border-hair bg-white/80 p-6 md:col-span-3"><h2 className="mb-1 text-xl font-semibold">סיימתם את כל המסלולים</h2><p className="text-sm text-mute">אפשר להמשיך לתרגל באתגר היומי ולחזור לכל שיעור.</p></div>
          )}
          <div className="md:col-span-2"><DailyChallengeCard /></div>
        </div>

      </div>
    </main>
  );
}
