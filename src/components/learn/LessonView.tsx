"use client";
import Link from "next/link";
import { useEffect } from "react";
import { MiniVideo } from "./MiniVideo";
import { videosOfLesson } from "@/lib/learn/videos";
import { AskAI } from "@/components/AskAI";
import { checkQuestions, nextAfter, trackProgress, TRACKS } from "@/lib/learn/catalog";
import { markDone, recordAnswer, setLast, useLearn } from "@/lib/learn/store";
import type { Lesson } from "@/lib/learn/types";
import { ArrowIcon, CheckIcon } from "../Icons";
import { Blocks } from "./Blocks";
import { QuestionCard } from "./Question";

export function LessonView({ lesson }: { lesson: Lesson }) {
  const s = useLearn();
  useEffect(() => { setLast(lesson.id); }, [lesson.id]);
  const check = checkQuestions(lesson);
  const done = !!s.done[lesson.id];
  const track = TRACKS.find((t) => t.id === lesson.track)!;
  const tp = trackProgress(s, lesson.track);
  const onAnswer = (qid: string, concept: string, ok: boolean) => {
    recordAnswer({ id: qid, concept }, ok);
    if (ok && check.every((q) => (q.id === qid ? true : s.answered[q.id]?.ok))) markDone(lesson.id);
  };
  // Next in course order after THIS lesson (never "first unfinished lesson overall").
  const next = nextAfter(lesson.id, { ...s, done: { ...s.done, [lesson.id]: 1 } });

  return (
    <main className="mx-auto max-w-2xl px-5 pt-8 pb-8">
      <Link href="/learn" className="mb-6 inline-flex items-center gap-2 text-sm text-mute hover:text-graphite"><ArrowIcon className="h-4 w-4 rotate-180" />{track.title}</Link>
      <div className="mb-2 flex items-center gap-3 text-xs text-mute"><span>{lesson.kind === "guide" ? "מדריך מעשי" : "שיעור"} · {lesson.minutes} דקות</span>{s.ready && done && <span className="flex items-center gap-1 text-sage"><CheckIcon className="h-3.5 w-3.5" />הושלם</span>}</div>
      <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{lesson.title}</h1>
      <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-sand" aria-hidden><div className="h-full rounded-full bg-graphite transition-all duration-500" style={{ width: `${s.ready ? tp.pct : 0}%` }} /></div>
      <p className="mt-7 mb-8 rounded-2xl bg-cream px-5 py-4 text-[17px] leading-relaxed text-ink-2">{lesson.hook}</p>

      {videosOfLesson(lesson.id).map((v) => <div key={v.id} className="mb-8"><MiniVideo video={v} /></div>)}

      <Blocks blocks={lesson.blocks} />

      <section className="mt-12" aria-labelledby="check-title">
        <h2 id="check-title" className="mb-1 text-xl font-semibold">בדיקה קצרה</h2>
        <p className="mb-6 text-sm text-mute">{check.length} שאלות. אפשר לנסות שוב אם טעיתם.</p>
        <div className="space-y-8">{check.map((q, i) => <QuestionCard key={q.id} q={q} retry index={i + 1} onAnswer={(ok) => onAnswer(q.id, q.concept, ok)} />)}</div>
      </section>

      {(lesson.track === "grow" || lesson.tags?.includes("invest")) && <AskAI lesson={lesson.id} className="mt-10" />}

      {next && (
        <Link href={`/learn/${next.id}`} className="mt-12 flex items-center justify-between rounded-3xl border border-hair bg-white/70 p-5 transition hover:border-stone">
          <span><span className="block text-xs text-mute">{done ? "השיעור הבא" : "המשיכו הלאה"}</span><span className="text-[17px] font-medium">{next.title}</span></span>
          <ArrowIcon className="h-5 w-5" />
        </Link>
      )}
    </main>
  );
}
