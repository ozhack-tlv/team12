"use client";
import Link from "next/link";
import { useState } from "react";
import { createPortal } from "react-dom";
import { LESSONS } from "@/lib/learn/catalog";
import { CONCEPT_NAMES } from "@/lib/learn/concepts";
import { buildChallenge } from "@/lib/learn/srs";
import { streakOf } from "@/lib/learn/game";
import { logChallenge, logIntro, recordAnswer, today, useLearn, EMPTY_STATE } from "@/lib/learn/store";
import { QuestionCard } from "./learn/Question";
import { CheckIcon, CloseIcon, FlameIcon } from "./Icons";

function Sheet({ onClose }: { onClose: () => void }) {
  const state = useLearn();
  // Built once when the sheet opens, from the learner's own history.
  const [ch] = useState(() => buildChallenge(state.ready ? state : EMPTY_STATE));
  const [xp0] = useState(() => state.xp);
  const [i, setI] = useState(0); const [answered, setAnswered] = useState(false);
  const [results, setResults] = useState<{ concept: string; ok: boolean }[]>([]);
  const q = ch.questions[i]; const finished = i >= ch.questions.length;

  const onAnswer = (ok: boolean) => {
    setAnswered(true);
    setResults((r) => [...r, { concept: q.concept, ok }]);
    if (!ch.intro) recordAnswer(q, ok);
  };
  const next = () => {
    if (i + 1 >= ch.questions.length) { const sc = results.filter((r) => r.ok).length; if (ch.intro) logIntro(sc, ch.questions.length); else logChallenge(sc, ch.questions.length); }
    setI(i + 1); setAnswered(false);
  };
  const good = [...new Set(results.filter((r) => r.ok).map((r) => r.concept))]; const weak = [...new Set(results.filter((r) => !r.ok).map((r) => r.concept))];
  const lessonFor = (c: string) => LESSONS.find((l) => l.concepts.includes(c));

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-graphite/40 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="האתגר היומי">
      <div className="fade-up max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-canvas p-6 sm:rounded-3xl sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-mute"><FlameIcon className="h-4 w-4 text-gold" />{ch.intro ? "אתגר היכרות" : "האתגר היומי"}</div>
          <button onClick={onClose} aria-label="סגירה" className="rounded-full p-1.5 hover:bg-cream"><CloseIcon className="h-5 w-5" /></button>
        </div>
        {!finished ? (
          <>
            <div className="mb-6 flex gap-1.5" aria-hidden>{ch.questions.map((_, k) => <span key={k} className={`h-1 flex-1 rounded-full ${k < i ? "bg-graphite" : k === i ? "bg-gold" : "bg-sand"}`} />)}</div>
            <QuestionCard key={q.id} q={q} onAnswer={onAnswer} />
            {answered && <button onClick={next} className="fade-up mt-6 w-full rounded-full bg-graphite py-3.5 font-medium text-canvas">{i + 1 >= ch.questions.length ? "לסיכום" : "הבאה"}</button>}
          </>
        ) : (
          <div className="fade-up">
            <h2 className="mb-1 text-2xl font-semibold">{ch.intro ? "זה היה קל, נכון?" : `${results.filter((r) => r.ok).length} מתוך ${results.length} נכונות`}</h2>
            {!ch.intro && <div className="mb-5 grid grid-cols-3 gap-2 text-center"><div className="rounded-2xl bg-white p-3"><div className="text-xs text-mute">נקודות</div><div className="text-xl font-semibold tabular-nums">+{Math.max(0, state.xp - xp0)}</div></div><div className="rounded-2xl bg-white p-3"><div className="text-xs text-mute">רצף</div><div className="text-xl font-semibold tabular-nums">{streakOf(state)}</div></div><div className="rounded-2xl bg-white p-3"><div className="text-xs text-mute">מושגים</div><div className="text-xl font-semibold tabular-nums">{new Set(results.map((r) => r.concept)).size}</div></div></div>}
            {ch.intro ? <p className="mb-6 text-mute">עכשיו אפשר להתחיל ללמוד בפועל, ואחרי כמה שיעורים האתגר היומי יתאים בדיוק למה שלמדתם.</p> : (
              <div className="mb-6 space-y-4 text-[15px]">
                {good.length > 0 && <div><p className="mb-1.5 text-xs text-mute">נשאר איתך</p><div className="flex flex-wrap gap-2">{good.map((c) => <span key={c} className="rounded-full bg-[#e8f0eb] px-3 py-1 text-sm text-[#2f5a45]">{CONCEPT_NAMES[c] ?? c}</span>)}</div></div>}
                {weak.length > 0 && <div><p className="mb-1.5 text-xs text-mute">כדאי לרענן</p><div className="flex flex-wrap gap-2">{weak.map((c) => { const l = lessonFor(c); return l ? <Link key={c} href={`/learn/${l.id}`} onClick={onClose} className="rounded-full bg-[#f7e7e0] px-3 py-1 text-sm text-[#7d3d24] underline-offset-4 hover:underline">{CONCEPT_NAMES[c] ?? c}</Link> : null; })}</div></div>}
                {weak.length > 0 && <p className="text-sm text-mute">הנושאים שטעיתם בהם יחזרו בקרוב, בדוגמאות אחרות.</p>}
              </div>
            )}
            {ch.intro ? <Link href="/learn/money" onClick={onClose} className="block w-full rounded-full bg-graphite py-3.5 text-center font-medium text-canvas">לשיעור הראשון</Link> : <button onClick={onClose} className="w-full rounded-full bg-graphite py-3.5 font-medium text-canvas">סגירה</button>}
          </div>
        )}
      </div>
    </div>
  );
}

export function DailyChallengeCard() {
  const s = useLearn(); const [open, setOpen] = useState(false);
  const todays = s.ready ? s.challenges.filter((c) => c.date === today() && c.total > 0) : [];
  const last = todays[todays.length - 1];
  const streak = s.ready ? streakOf(s) : 0;
  return (
    <>
      {last ? (
        <div className="flex h-full flex-col rounded-3xl bg-graphite p-6 text-canvas sm:p-7">
          <div className="mb-3 flex items-center gap-2 text-sm text-gold"><CheckIcon className="h-4 w-4" />האתגר היומי הושלם</div>
          <h2 className="mb-1 text-xl font-semibold">{last.score} מתוך {last.total} נכונות</h2>
          <p className="mb-5 text-sm text-stone">{streak > 0 ? `רצף של ${streak} ${streak === 1 ? "יום" : "ימים"}. ` : ""}אתגר חדש מחכה לכם מחר.</p>
          <button onClick={() => setOpen(true)} className="mt-auto self-start rounded-full border border-stone/50 px-5 py-2.5 text-sm text-canvas transition hover:border-canvas">לתרגל שוב (בלי נקודות נוספות)</button>
        </div>
      ) : (
        <div className="flex h-full flex-col rounded-3xl bg-graphite p-6 text-canvas sm:p-7">
          <div className="mb-3 flex items-center gap-2 text-sm text-gold"><FlameIcon className="h-4 w-4" />האתגר היומי שלך</div>
          <h2 className="mb-1 text-xl font-semibold">כמה ממה שלמדת עדיין נשאר איתך?</h2>
          <p className="mb-5 text-sm text-stone">{s.ready && Object.keys(s.concepts).length ? "3–5 שאלות אישיות" : "3 שאלות היכרות"} · כשתי דקות</p>
          <button onClick={() => setOpen(true)} className="mt-auto self-start rounded-full bg-canvas px-6 py-3 text-sm font-medium text-graphite transition hover:bg-white">בואו נבדוק</button>
        </div>
      )}
      {open && createPortal(<Sheet onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}
