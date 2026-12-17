"use client";
import { useState } from "react";
import { ils, ils2 } from "@/lib/learn/format";
import { Card, Note } from "./ui";
import { CheckIcon } from "../Icons";

// Entirely fictional payslip. The deduction amounts are made up for teaching and are NOT real rates.
type Row = { key: string; label: string; value: string; explain: string; group: "earn" | "ded" | "net" };
const HOURS = 80, RATE = 27.75, GROSS = HOURS * RATE, BL = 30, HEALTH = 70, TAX = 0;
const NET = GROSS - BL - HEALTH - TAX;
const rows = (hours: number): Row[] => {
  const gross = hours * RATE;
  return [
    { key: "hours", label: "שעות עבודה", value: String(hours), explain: "כמה שעות המעסיק מדווח שעבדתם החודש. תמיד השוו ליומן שלכם.", group: "earn" },
    { key: "rate", label: "תעריף לשעה", value: ils2(RATE), explain: "כמה מקבלים על שעה. הוא צריך להיות לפחות שכר המינימום לגילכם.", group: "earn" },
    { key: "gross", label: "שכר ברוטו", value: ils2(gross), explain: "שעות כפול תעריף. זה השכר לפני ניכויים.", group: "earn" },
    { key: "tax", label: "מס הכנסה", value: ils2(TAX), explain: "מס על ההכנסה. אצל בעלי הכנסה נמוכה זה לעיתים אפס, בזכות נקודות זיכוי.", group: "ded" },
    { key: "bl", label: "ביטוח לאומי", value: ils2(BL), explain: "ניכוי שמממן קצבאות ושירותים ציבוריים. הסכום בדוגמה מדומה.", group: "ded" },
    { key: "health", label: "מס בריאות", value: ils2(HEALTH), explain: "ניכוי שמממן שירותי בריאות. הסכום בדוגמה מדומה.", group: "ded" },
    { key: "net", label: "שכר נטו", value: ils2(gross - BL - HEALTH - TAX), explain: "מה שנכנס בפועל לחשבון: ברוטו פחות כל הניכויים.", group: "net" },
  ];
};

function Slip({ hours, onPick, picked, highlight }: { hours: number; onPick: (k: string) => void; picked: string | null; highlight?: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-hair bg-white">
      <div className="border-b border-hair bg-cream px-5 py-3 text-sm"><b>תלוש משכורת לדוגמה</b> <span className="text-mute">· חודש אחד · נתונים מדומים</span></div>
      <ul>
        {rows(hours).map((r) => (
          <li key={r.key}>
            <button type="button" onClick={() => onPick(r.key)} aria-pressed={picked === r.key} className={`flex w-full items-center justify-between px-5 py-3.5 text-start text-[15px] transition hover:bg-canvas ${picked === r.key ? (highlight ? "bg-[#f6efdf]" : "bg-canvas") : ""} ${r.group === "net" ? "border-t border-hair font-semibold" : ""}`}>
              <span className={r.group === "ded" ? "text-mute" : ""}>{r.label}</span><span className="tabular-nums">{r.value}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Payslip() {
  const [k, setK] = useState<string | null>("gross");
  const r = rows(HOURS).find((x) => x.key === k);
  return (
    <Card className="space-y-4">
      <Slip hours={HOURS} onPick={setK} picked={k} />
      {r && <p role="status" className="rounded-2xl bg-canvas p-4 text-sm leading-relaxed text-ink-2"><b>{r.label}:</b> {r.explain}</p>}
      <Note>הסכומים והניכויים בתלוש הזה מדומים לצורכי הדגמה, ואינם שיעורים אמיתיים. סך הניכויים בדוגמה: {ils(GROSS - NET)}.</Note>
    </Card>
  );
}

export function PayslipError() {
  const [guess, setGuess] = useState<string | null>(null);
  const logged = 92;
  const correct = guess === "hours";
  return (
    <Card className="space-y-4">
      <p className="text-[15px] leading-relaxed text-ink-2">ביומן האישי שלכם רשמתם שעבדתם <b>{logged} שעות</b> החודש. לחצו על השורה שלדעתכם לא נכונה:</p>
      <Slip hours={HOURS} onPick={setGuess} picked={guess} highlight="x" />
      {guess && (
        <div role="status" className={`fade-up rounded-2xl p-4 text-sm leading-relaxed ${correct ? "bg-[#e8f0eb] text-[#2f5a45]" : "bg-[#f7e7e0] text-[#7d3d24]"}`}>
          {correct ? (
            <><p className="mb-2 flex items-center gap-2 font-medium"><CheckIcon className="h-4 w-4" />נכון! בתלוש {HOURS} שעות, ובפועל עבדתם {logged}.</p><p>חסרות 12 שעות, כלומר כ-{ils(12 * RATE)} ברוטו. מה עושים: מדברים עם המעסיק ומבקשים תיקון בכתב. אם זה לא נפתר, אפשר לפנות למשרד העבודה.</p></>
          ) : <p>לא בדיוק. בדקו שוב: מה ביומן שלכם לא תואם לתלוש?</p>}
        </div>
      )}
    </Card>
  );
}
