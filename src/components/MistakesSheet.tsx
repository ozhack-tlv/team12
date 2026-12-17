"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { getQuestion } from "@/lib/learn/catalog";
import { fixMistake, mistakeQueue, useLearn } from "@/lib/learn/store";
import { QuestionCard } from "./learn/Question";
import { CloseIcon } from "./Icons";
import type { Question } from "@/lib/learn/types";

function Sheet({ onClose }: { onClose: () => void }) {
  const s = useLearn();
  // Snapshot of the queue when the sheet opens, so answering doesn't reshuffle it.
  const [list] = useState<Question[]>(() => mistakeQueue(s).map((id) => getQuestion(id)).filter((q): q is Question => !!q).slice(0, 5));
  const [i, setI] = useState(0); const [done, setDone] = useState(false); const [fixed, setFixed] = useState(0);
  const q = list[i]; const finished = i >= list.length;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-graphite/40 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="לומדים מהטעויות">
      <div className="fade-up max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-canvas p-6 sm:rounded-3xl sm:p-8">
        <div className="mb-5 flex items-center justify-between"><span className="text-sm text-mute">לומדים מהטעויות</span><button onClick={onClose} aria-label="סגירה" className="rounded-full p-1.5 hover:bg-cream"><CloseIcon className="h-5 w-5" /></button></div>
        {!finished && q ? (
          <>
            <p className="mb-4 text-xs text-mute">שאלה {i + 1} מתוך {list.length} · שאלה שהתקשיתם בה בעבר</p>
            <QuestionCard key={q.id} q={q} onAnswer={(ok) => { setDone(true); if (ok) { fixMistake(q); setFixed((n) => n + 1); } }} />
            {done && <button onClick={() => { setI(i + 1); setDone(false); }} className="fade-up mt-6 w-full rounded-full bg-graphite py-3.5 font-medium text-canvas">{i + 1 >= list.length ? "לסיכום" : "הבאה"}</button>}
          </>
        ) : (
          <div className="fade-up text-center"><h3 className="mb-2 text-2xl font-semibold">{fixed > 0 ? `תיקנתם ${fixed} מתוך ${list.length}` : "סיימתם את הסבב"}</h3><p className="mb-6 text-sm text-mute">שאלות שלא נענו נכון יחזרו בהמשך, בלי עונש.</p><button onClick={onClose} className="w-full rounded-full bg-graphite py-3.5 font-medium text-canvas">סגירה</button></div>
        )}
      </div>
    </div>
  );
}

export function MistakesCard() {
  const s = useLearn(); const [open, setOpen] = useState(false);
  const n = s.ready ? mistakeQueue(s).length : 0;
  return (
    <section className="rounded-3xl border border-hair bg-white/70 p-5 sm:p-6">
      <h2 className="text-lg font-semibold">לומדים מהטעויות</h2>
      <p className="mb-4 mt-1 text-sm text-mute">{n > 0 ? `יש ${n} שאלות שהתקשיתם בהן. חוזרים עליהן ומקבלים נקודות על כל תיקון.` : "אין כרגע שאלות לחזרה. כשתטעו בשאלה, היא תחכה כאן."}</p>
      {n > 0 && <button type="button" onClick={() => setOpen(true)} className="rounded-full bg-graphite px-5 py-2.5 text-sm font-medium text-canvas">לחזור על הטעויות</button>}
      {open && createPortal(<Sheet onClose={() => setOpen(false)} />, document.body)}
    </section>
  );
}
