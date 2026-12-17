"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GOALS, GOAL_ORDER, computePlan, lessonTitle, planPct, stepDone, validate, type GoalType, type PlanData } from "@/lib/learn/plans";
import { deletePlan, savePlan, togglePlanStep, updatePlanSaved, useLearn } from "@/lib/learn/store";
import { localDate } from "@/lib/learn/game";
import { ArrowIcon, CheckIcon, CloseIcon } from "./Icons";
import { GoalIcon } from "./GoalIcons";

const input = "w-full rounded-xl border border-hair bg-white px-3.5 py-2.5 text-base outline-none focus:border-graphite";

function PlanForm({ type, initial, onDone, onCancel }: { type: GoalType; initial?: PlanData; onDone: (p: PlanData) => void; onCancel: () => void }) {
  const def = GOALS[type];
  const [a, setA] = useState<Record<string, string>>(initial?.answers ?? (initial ? {} : { saved: "0" }));
  const [saved, setSaved] = useState(String(initial?.saved ?? 0));
  const [err, setErr] = useState("");
  const set = (k: string, v: string) => { setA((x) => ({ ...x, [k]: v })); setErr(""); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const merged = { ...a, saved };
    const bad = validate(type, merged);
    if (bad) { setErr(bad); return; }
    const sv = def.kind === "saving" ? Math.max(0, parseFloat(saved) || 0) : initial?.saved ?? 0;
    onDone({ id: initial?.id ?? (type === "custom" ? `custom-${Date.now()}` : type), type, answers: Object.fromEntries(Object.entries(merged).filter(([k]) => k !== "saved")), saved: sv, steps: initial?.steps ?? {}, created: initial?.created ?? localDate() });
  };
  return (
    <form onSubmit={submit} className="space-y-4" aria-label={def.label}>
            {def.fields.map((f) => {
        const isSaved = f.key === "saved";
        return (
          <div key={f.key}>
            <label className="mb-1.5 block text-sm text-ink-2" htmlFor={`f-${f.key}`}>{f.label}{f.optional ? " (לא חובה)" : ""}</label>
            {f.kind === "choice" ? (
              <div className="flex flex-wrap gap-2" role="group" aria-label={f.label}>{f.options!.map((o) => <button key={o} type="button" aria-pressed={a[f.key] === o} onClick={() => set(f.key, o)} className={`rounded-full border px-3.5 py-2 text-sm transition ${a[f.key] === o ? "border-graphite bg-graphite text-canvas" : "border-hair bg-white hover:border-stone"}`}>{o}</button>)}</div>
            ) : f.kind === "number" ? (
              <input id={`f-${f.key}`} type="number" inputMode="decimal" min={0} className={input} value={isSaved ? saved : a[f.key] ?? ""} onChange={(e) => (isSaved ? setSaved(e.target.value) : set(f.key, e.target.value))} placeholder="₪" />
            ) : f.kind === "date" ? (
              <input id={`f-${f.key}`} type="date" min={localDate()} className={input} value={a[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} />
            ) : (
              <input id={`f-${f.key}`} type="text" maxLength={60} className={input} value={a[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} />
            )}
            {f.hint && <p className="mt-1 text-xs text-mute">{f.hint}</p>}
          </div>
        );
      })}
      {err && <p role="alert" className="text-sm text-clay">{err}</p>}
      <div className="flex flex-wrap gap-3 pt-1">
        <button type="submit" className="flex-1 rounded-full bg-graphite px-6 py-3.5 text-base font-semibold text-canvas shadow-[0_10px_24px_-12px_rgba(31,33,37,.6)] transition hover:bg-ink-2 sm:flex-none">{initial ? "עדכנו את התוכנית" : "בנו לי תוכנית אישית"}</button>
        <button type="button" onClick={onCancel} className="rounded-full border border-hair bg-white px-5 py-3 text-sm">ביטול</button>
      </div>
    </form>
  );
}


const ils = (n: number) => `₪${Math.round(n).toLocaleString("he-IL")}`;
const BLURB: Record<GoalType, string> = {
  trip: "יעד, תאריך ותקציב לטיול", device: "טלפון, מחשב או כל מכשיר", study: "הוצאות הלימודים הראשונות", bank: "מה צריך ואיך בוחרים",
  job: "זכויות, תלוש וטפסים", payslip: "ברוטו, נטו וניכויים", invest: "להבין לפני שמתחילים", budget: "לאן הכסף הולך כל חודש",
  emergency: "כרית לימים לא צפויים", custom: "כל מטרה אחרת שלכם",
};

function Ring({ pct, tone }: { pct: number; tone: string }) {
  const r = 38, c = 2 * Math.PI * r;
  return (
    <div className="relative h-24 w-24 shrink-0" role="img" aria-label={`${pct}% הושלמו`}>
      <svg viewBox="0 0 96 96" className="h-full w-full -rotate-90"><circle cx="48" cy="48" r={r} fill="none" strokeWidth="8" className="stroke-sand" /><circle cx="48" cy="48" r={r} fill="none" strokeWidth="8" strokeLinecap="round" className={`${tone} transition-[stroke-dashoffset] duration-700 ease-out`} strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(100, pct) / 100)} /></svg>
      <div className="absolute inset-0 flex items-center justify-center text-xl font-semibold tabular-nums">{pct}%</div>
    </div>
  );
}

function PlanCard({ p, now, onEdit }: { p: PlanData; now: number; onEdit: () => void }) {
  const s = useLearn(); const c = computePlan(p, now); const pct = planPct(s, p, c);
  const def = GOALS[p.type]; const money = def.kind === "saving" || def.kind === "budget";
  const [upd, setUpd] = useState(false); const [mode, setMode] = useState<"add" | "set">("add"); const [amount, setAmount] = useState("");
  const [del, setDel] = useState(false); const [gain, setGain] = useState<number | null>(null); const [err, setErr] = useState("");
  const tone = c.status === "warn" ? "stroke-clay" : "stroke-sage"; const noteTone = c.status === "warn" ? "bg-clay/10 text-[#8a4a2e]" : c.status === "ok" ? "bg-sage/10 text-[#2f5a45]" : "bg-cream text-ink-2";
  const spend = def.kind === "budget";
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = parseFloat(amount);
    if (!Number.isFinite(v) || v < 0 || (mode === "add" && v === 0)) { setErr("הזינו סכום תקין"); return; }
    const before = p.saved; updatePlanSaved(p.id, v, mode);
    const delta = (mode === "add" ? before + v : v) - before;
    setGain(delta); setUpd(false); setAmount(""); setErr(""); setTimeout(() => setGain(null), 3000);
  };
  const path = c.kind === "guide" ? c.steps.map((st) => ({ id: st.id, text: st.text, lesson: st.lesson, done: stepDone(s, p, st), manual: !st.lesson })) : c.lessons.map((l) => ({ id: l, text: lessonTitle(l), lesson: l, done: !!s.done[l], manual: false }));
  const doneN = path.filter((x) => x.done).length; const nextStep = path.find((x) => !x.done && x.lesson);
  const hist = [...(p.history ?? [])].reverse();
  return (
    <article className="rounded-3xl border border-hair bg-white p-5 sm:p-6" aria-label={c.title}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cream text-graphite"><GoalIcon type={p.type} /></span><div className="min-w-0"><div className="text-xs text-mute">{def.label}</div><h3 className="truncate text-xl font-semibold leading-tight">{c.title}</h3></div></div>
        <div className="flex shrink-0 gap-1 text-sm"><button type="button" onClick={onEdit} className="rounded-full border border-hair px-3.5 py-1.5 hover:border-graphite">עריכה</button>{!del ? <button type="button" onClick={() => setDel(true)} className="rounded-full px-3 py-1.5 text-mute hover:text-clay">מחיקה</button> : <><button type="button" onClick={() => deletePlan(p.id)} className="rounded-full bg-clay px-3.5 py-1.5 text-canvas">למחוק סופית</button><button type="button" onClick={() => setDel(false)} className="rounded-full px-3 py-1.5 text-mute hover:text-graphite">ביטול</button></>}</div>
      </div>

      <div className="mb-4 flex items-center gap-5">
        <Ring pct={pct} tone={tone} />
        {c.metrics.length > 0 ? <dl className="grid min-w-0 flex-1 grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">{c.metrics.map((m) => <div key={m.label}><dt className="text-xs text-mute">{m.label}</dt><dd className="text-[17px] font-semibold tabular-nums">{m.value}</dd></div>)}</dl> : <p className="text-sm text-ink-2">{doneN} מתוך {path.length} צעדים הושלמו</p>}
      </div>

      {money && (
        <div className="mb-4">
          {!upd ? (
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => { setUpd(true); setMode("add"); }} className="rounded-full bg-graphite px-6 py-3 text-sm font-semibold text-canvas shadow-[0_10px_24px_-14px_rgba(31,33,37,.6)] transition hover:bg-ink-2">{spend ? "עדכון הוצאות" : "עדכון חיסכון"}</button>
              {gain !== null && <span role="status" className="pop rounded-full bg-sage/15 px-3 py-1 text-sm font-medium tabular-nums text-[#2f5a45]">{gain >= 0 ? "+" : "−"}{ils(Math.abs(gain))}</span>}
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-3 rounded-2xl bg-cream/70 p-4">
              <div className="flex gap-2" role="group" aria-label="סוג העדכון">{([["add", spend ? "הוצאה חדשה" : "הפקדה חדשה"], ["set", "קביעת סכום כולל"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)} className={`rounded-full border px-3.5 py-1.5 text-sm ${mode === k ? "border-graphite bg-graphite text-canvas" : "border-hair bg-white"}`}>{l}</button>)}</div>
              <div className="flex items-end gap-2"><div className="min-w-0 flex-1"><label htmlFor={`sv-${p.id}`} className="mb-1 block text-xs text-mute">{mode === "add" ? (spend ? "כמה הוצאתם?" : "כמה הוספתם?") : spend ? "סך ההוצאות החודש" : "סך החיסכון עד עכשיו"} (₪)</label><input id={`sv-${p.id}`} autoFocus type="number" inputMode="decimal" min={0} value={amount} onChange={(e) => { setAmount(e.target.value); setErr(""); }} className={input} placeholder={mode === "set" ? String(p.saved) : "0"} /></div><button type="submit" className="rounded-full bg-graphite px-5 py-2.5 text-sm text-canvas">שמירה</button><button type="button" onClick={() => setUpd(false)} className="rounded-full border border-hair bg-white px-4 py-2.5 text-sm">ביטול</button></div>
              {err && <p role="alert" className="text-sm text-clay">{err}</p>}
            </form>
          )}
        </div>
      )}

      {c.notes.map((n) => <p key={n} className={`mb-2 rounded-2xl px-4 py-3 text-sm leading-relaxed ${noteTone}`}>{n}</p>)}
      {c.adjustments.length > 0 && <div className="mb-3 rounded-2xl border border-hair p-4 text-sm"><p className="mb-1.5 font-medium">אפשר להתאים:</p><ul className="list-disc space-y-1 ps-5 text-ink-2">{c.adjustments.map((x) => <li key={x}>{x}</li>)}</ul></div>}

      {path.length > 0 && (
        <div className="mt-4 border-t border-hair pt-4">
          <div className="mb-2 flex items-baseline justify-between"><h4 className="text-sm font-semibold">מסלול הלמידה למטרה</h4><span className="text-xs tabular-nums text-mute">{doneN}/{path.length}</span></div>
          <ul className="space-y-1">
            {path.map((x) => (
              <li key={x.id} className="flex items-center gap-3 text-sm">
                <button type="button" role="checkbox" aria-checked={x.done} aria-label={x.text} disabled={!x.manual} onClick={() => x.manual && togglePlanStep(p.id, x.id)} className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${x.done ? "border-graphite bg-graphite text-canvas" : "border-stone"} ${x.manual ? "" : "cursor-default"}`}>{x.done && <CheckIcon className="h-3 w-3" />}</button>
                {x.lesson ? <Link href={`/learn/${x.lesson}`} className={`min-w-0 flex-1 py-1.5 hover:underline ${x.done ? "text-mute" : "text-graphite"}`}>{c.kind === "guide" ? <>{x.text} <span className="text-mute">· {lessonTitle(x.lesson)}</span></> : x.text}</Link> : <span className={`min-w-0 flex-1 py-1.5 ${x.done ? "text-mute" : "text-ink-2"}`}>{x.text}</span>}
              </li>
            ))}
          </ul>
          {nextStep && <Link href={`/learn/${nextStep.lesson}`} className="group mt-3 inline-flex items-center gap-2 rounded-full border border-graphite px-5 py-2.5 text-sm font-medium transition hover:bg-graphite hover:text-canvas">{doneN > 0 ? "להמשך המסלול" : "להתחיל את המסלול"}<ArrowIcon className="h-4 w-4 transition group-hover:-translate-x-1" /></Link>}
          {!nextStep && path.every((x) => x.done) && <p className="mt-3 text-sm text-sage">סיימתם את מסלול הלמידה של המטרה הזו.</p>}
        </div>
      )}

      {(c.kind !== "guide" && c.steps.length > 0) && (
        <details className="mt-3 text-sm"><summary className="cursor-pointer py-1 text-ink-2">{c.kind === "budget" ? "צעדים מומלצים" : "טיפים לדרך"}</summary>
          <ul className="mt-2 space-y-1.5">{c.steps.map((st) => { const on = stepDone(s, p, st); return <li key={st.id} className="flex items-start gap-3"><button type="button" role="checkbox" aria-checked={on} aria-label={st.text} onClick={() => togglePlanStep(p.id, st.id)} className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${on ? "border-graphite bg-graphite text-canvas" : "border-stone"}`}>{on && <CheckIcon className="h-3 w-3" />}</button><span className={on ? "text-mute" : "text-ink-2"}>{st.text}</span></li>; })}</ul>
        </details>
      )}
      {money && (
        <details className="mt-1 text-sm"><summary className="cursor-pointer py-1 text-ink-2">{spend ? "היסטוריית עדכונים" : "היסטוריית חיסכון"}{hist.length ? ` (${hist.length})` : ""}</summary>
          {hist.length ? <ul className="mt-2 divide-y divide-hair rounded-2xl border border-hair">{hist.map((h) => <li key={h.at} className="flex items-center justify-between gap-3 px-4 py-2.5"><span className="text-mute">{new Date(h.at).toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric" })}</span><span className="tabular-nums"><b className={`font-medium ${h.amount < 0 ? "text-clay" : "text-[#2f5a45]"}`}>{h.amount < 0 ? "−" : "+"}{ils(Math.abs(h.amount))}</b> <span className="text-xs text-mute">· סך {ils(h.total)}</span></span></li>)}</ul> : <p className="mt-2 text-mute">עוד אין עדכונים. אחרי העדכון הראשון יופיע כאן תאריך וסכום.</p>}
        </details>
      )}
    </article>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onClose]);
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-graphite/40 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="fade-up max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-canvas p-5 sm:rounded-3xl sm:p-7">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-semibold">{title}</h2><button type="button" onClick={onClose} aria-label="סגירה" className="rounded-full p-1.5 hover:bg-cream"><CloseIcon className="h-5 w-5" /></button></div>
        {children}
      </div>
    </div>, document.body);
}

function GoalCarousel({ plans, onPick }: { plans: PlanData[]; onPick: (t: GoalType) => void }) {
  const ref = useRef<HTMLUListElement>(null);
  const go = (dir: 1 | -1) => { const el = ref.current; if (!el) return; const rtl = getComputedStyle(el).direction === "rtl"; el.scrollBy({ left: dir * (rtl ? -1 : 1) * el.clientWidth * 0.8, behavior: "smooth" }); };
  return (
    <div>
      <p className="mb-3 text-sm text-mute">גללו או החליקו בין האפשרויות, ובחרו מטרה. אפשר כמה במקביל.</p>
      <div className="relative">
        <ul ref={ref} tabIndex={0} aria-label="סוגי מטרות" className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-1 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {GOAL_ORDER.map((t) => { const has = t !== "custom" && plans.some((p) => p.type === t); return (
            <li key={t} className="w-[44%] shrink-0 snap-start sm:w-[30%]">
              <button type="button" onClick={() => onPick(t)} className="flex h-full w-full flex-col items-start gap-3 rounded-3xl border border-hair bg-white p-4 text-start transition hover:border-graphite focus-visible:border-graphite">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cream"><GoalIcon type={t} className="h-6 w-6" /></span>
                <span className="block"><span className="block text-[15px] font-semibold leading-snug">{GOALS[t].label}</span><span className="mt-1 block text-xs leading-snug text-mute">{has ? "כבר יש תוכנית, לעריכה" : BLURB[t]}</span></span>
              </button>
            </li>); })}
        </ul>
        <div className="mt-1 hidden justify-end gap-2 sm:flex">
          <button type="button" onClick={() => go(-1)} aria-label="הקודם" className="flex h-9 w-9 items-center justify-center rounded-full border border-hair bg-white hover:border-graphite"><ArrowIcon className="h-4 w-4 rotate-180" /></button>
          <button type="button" onClick={() => go(1)} aria-label="הבא" className="flex h-9 w-9 items-center justify-center rounded-full border border-hair bg-white hover:border-graphite"><ArrowIcon className="h-4 w-4" /></button>
        </div>
      </div>
    </div>
  );
}

export function PlansSection() {
  const s = useLearn();
  const [now, setNow] = useState(0);
  const [modal, setModal] = useState<null | { type?: GoalType; plan?: PlanData }>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [flash, setFlash] = useState("");
  useEffect(() => { setNow(Date.now()); }, []);
  const plans = s.ready ? s.plans : [];
  const cur = plans.find((p) => p.id === sel) ?? plans[0];
  const pick = (type: GoalType) => setModal({ type, plan: type === "custom" ? undefined : plans.find((p) => p.type === type) });
  const close = () => setModal(null);
  return (
    <section id="plans" aria-labelledby="plans-h">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="plans-h" className="text-xl font-semibold tracking-tight sm:text-2xl">המטרות והתוכניות שלי</h2>
        <button type="button" onClick={() => setModal({})} className="shrink-0 whitespace-nowrap rounded-full bg-graphite px-4 py-2.5 text-sm font-medium text-canvas transition hover:bg-ink-2 sm:px-5">+ מטרה חדשה</button>
      </div>
      {flash && <p role="status" className="mb-3 text-sm font-medium text-sage">{flash}</p>}

      {plans.length > 1 && (
        <div role="tablist" aria-label="התוכניות שלי" className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {plans.map((p) => { const on = p.id === cur?.id; const c = now ? computePlan(p, now) : null; return (
            <button key={p.id} type="button" role="tab" aria-selected={on} onClick={() => setSel(p.id)} className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${on ? "border-graphite bg-graphite text-canvas" : "border-hair bg-white hover:border-stone"}`}>
              <GoalIcon type={p.type} className="h-4 w-4" /><span className="max-w-[9rem] truncate">{c?.title ?? GOALS[p.type].short}</span>{c && <span className={`text-xs tabular-nums ${on ? "text-stone" : "text-mute"}`}>{planPct(s, p, c)}%</span>}
            </button>); })}
        </div>
      )}

      {s.ready && now > 0 && cur && <div key={cur.id} className="fade-up"><PlanCard p={cur} now={now} onEdit={() => setModal({ type: cur.type, plan: cur })} /></div>}
      {s.ready && plans.length === 0 && (
        <div className="rounded-3xl border border-dashed border-stone bg-white/60 p-6 text-center sm:p-8">
          <p className="mx-auto mb-4 max-w-sm text-[15px] leading-relaxed text-ink-2">עוד אין לכם מטרות. בחרו מטרה, כמו טיול או מכשיר, וקבלו תוכנית אישית עם יעד חודשי ומסלול למידה.</p>
          <button type="button" onClick={() => setModal({})} className="rounded-full bg-graphite px-6 py-3 text-sm font-semibold text-canvas">+ מטרה חדשה</button>
        </div>
      )}

      {modal && (
        <Modal title={modal.type ? (modal.plan ? "עריכת תוכנית" : GOALS[modal.type].label) : "בחרו מטרה"} onClose={close}>
          {modal.type ? (
            <PlanForm key={`${modal.type}-${modal.plan?.id ?? "new"}`} type={modal.type} initial={modal.plan} onCancel={modal.plan || !modal.type ? close : () => setModal({})} onDone={(p) => { savePlan(p); setSel(p.id); setFlash(modal.plan ? "התוכנית עודכנה." : "התוכנית נבנתה ונשמרה."); setTimeout(() => setFlash(""), 4000); close(); }} />
          ) : <GoalCarousel plans={plans} onPick={pick} />}
        </Modal>
      )}
    </section>
  );
}
