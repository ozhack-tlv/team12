"use client";
import { useMemo, useState } from "react";
import { BANKS, BANK_DATA_IS_DEMO, BANK_DATA_UPDATED, BANK_OFFICIAL_LINK } from "@/lib/learn/bankData";
import { Card, Note } from "./ui";
import { DemoBadge } from "../DemoBadge";

const PREFS = [{ k: "nofee", l: "בלי עמלה" }, { k: "digital", l: "אפליקציה דיגיטלית" }, { k: "rate", l: "ריבית על חיסכון" }] as const;
const GLOSS: [string, string][] = [
  ["עמלת ניהול", "תשלום חודשי על החזקת החשבון. כדאי לשאול אם יש פטור לצעירים."],
  ["כרטיס דביט", "כרטיס שמוריד כסף ישירות מהחשבון."],
  ["ריבית על חיסכון", "מה הבנק נותן לכם על כסף שמפקידים אצלו."],
  ["הגבלות", "מגבלות על משיכות או העברות, שנפוצות בחשבונות של קטינים."],
];

export function Banks() {
  const [age, setAge] = useState<number | null>(null);
  const a = age ?? 16;
  const [prefs, setPrefs] = useState<string[]>([]);
  const rows = useMemo(() => BANKS.map((b) => {
    const eligible = a >= b.minAge;
    let score = eligible ? 1 : 0;
    if (prefs.includes("nofee") && b.monthlyFee === 0) score += 2;
    if (prefs.includes("digital") && b.digital) score += 2;
    if (prefs.includes("rate") && b.savingsRate !== null) score += 1 + b.savingsRate / 10;
    return { b, eligible, score };
  }).sort((x, y) => y.score - x.score), [a, prefs]);
  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-medium">השוואת חשבונות לצעירים</h3>{BANK_DATA_IS_DEMO && <DemoBadge>נתוני הדגמה, בנקים בדויים</DemoBadge>}</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="mb-1.5 block text-sm text-ink-2" htmlFor="bank-age">הגיל שלכם</label>
          <select id="bank-age" value={a} onChange={(e) => setAge(+e.target.value)} className="w-full rounded-xl border border-hair bg-white/80 px-4 py-2.5 text-base outline-none focus:border-graphite">{[15, 16, 17, 18].map((n) => <option key={n} value={n}>{n}</option>)}</select></div>
        <div><p className="mb-1.5 text-sm text-ink-2">מה חשוב לכם?</p><div className="flex flex-wrap gap-2">{PREFS.map((p) => { const on = prefs.includes(p.k); return <button key={p.k} type="button" aria-pressed={on} onClick={() => setPrefs((s) => (on ? s.filter((x) => x !== p.k) : [...s, p.k]))} className={`rounded-full border px-3.5 py-1.5 text-sm ${on ? "border-graphite bg-graphite text-canvas" : "border-hair bg-white/70"}`}>{p.l}</button>; })}</div></div>
      </div>
      <div className="grid gap-3">
        {rows.map(({ b, eligible }, i) => (
          <article key={b.id} className={`rounded-2xl border p-5 ${eligible ? "border-hair bg-white" : "border-hair bg-canvas opacity-70"}`}>
            <div className="mb-3 flex items-center justify-between"><h4 className="font-medium">{b.name}</h4>{eligible ? (i === 0 && prefs.length > 0 && <span className="rounded-full bg-[#e8f0eb] px-3 py-1 text-xs text-sage">התאמה טובה ביותר</span>) : <span className="text-xs text-clay">מגיל {b.minAge}</span>}</div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
              <div><dt className="text-xs text-mute">גיל פתיחה מינימלי</dt><dd>{b.minAge}{b.parentRequired ? " · עם הורה" : ""}</dd></div>
              <div><dt className="text-xs text-mute">עמלת ניהול</dt><dd>{b.monthlyFee === null ? "לא ידוע" : b.monthlyFee === 0 ? "ללא" : `₪${b.monthlyFee} לחודש`}</dd></div>
              <div><dt className="text-xs text-mute">כרטיס דביט</dt><dd>{b.debitCard ? "כן" : "לא"}</dd></div>
              <div><dt className="text-xs text-mute">ריבית על חיסכון</dt><dd>{b.savingsRate === null ? "אין" : `${b.savingsRate}%`}</dd></div>
              <div><dt className="text-xs text-mute">שירות דיגיטלי</dt><dd>{b.digital ? "כן" : "לא"}</dd></div>
              <div><dt className="text-xs text-mute">הגבלות</dt><dd>{b.limits}</dd></div>
            </dl>
            <p className="mt-3 text-xs text-mute">{b.perks.join(" · ")}</p>
          </article>
        ))}
      </div>
      <details className="rounded-2xl border border-hair px-4 py-3 text-sm"><summary className="cursor-pointer font-medium text-ink-2">מה המשמעות של כל קריטריון?</summary><dl className="mt-3 space-y-2">{GLOSS.map(([t, d]) => <div key={t}><dt className="font-medium">{t}</dt><dd className="text-mute">{d}</dd></div>)}</dl></details>
      <Note>{BANK_DATA_UPDATED}. אלו בנקים בדויים, והתנאים אינם אמיתיים. להשוואה אמיתית בדקו את האתרים הרשמיים של הבנקים ואת <a href={BANK_OFFICIAL_LINK} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">בנק ישראל</a>.</Note>
    </Card>
  );
}
